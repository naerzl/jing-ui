import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

const dist = path.resolve('dist')
const basePath = process.env.DOCS_BASE_PATH ?? ''
const manifestsOnly = process.argv.includes('--manifests-only')
const registry = JSON.parse(readFileSync('registry.json', 'utf8'))
const errors = []
const warnings = []
const REQUIRED_DOC_SECTIONS = [
  '安装',
  '使用方法',
  '属性',
  '交互说明',
  '无障碍说明',
]
const MIN_SECTION_CHARS = 10

function skipString(source, start) {
  const quote = source[start]
  let index = start + 1
  while (index < source.length) {
    const char = source[index]
    if (char === '\\') {
      index += 2
      continue
    }
    if (char === quote) return index + 1
    index += 1
  }
  throw new Error('未闭合字符串或模板字符串')
}

function findMatchingBrace(source, openIndex) {
  let depth = 0
  let index = openIndex
  while (index < source.length) {
    const char = source[index]
    if (char === "'" || char === '"' || char === '`') {
      index = skipString(source, index)
      continue
    }
    if (char === '/' && source[index + 1] === '/') {
      const newline = source.indexOf('\n', index)
      index = newline === -1 ? source.length : newline + 1
      continue
    }
    if (char === '/' && source[index + 1] === '*') {
      const close = source.indexOf('*/', index + 2)
      if (close === -1) throw new Error('未闭合注释')
      index = close + 2
      continue
    }
    if (char === '{') depth += 1
    else if (char === '}') {
      depth -= 1
      if (depth === 0) return index
    }
    index += 1
  }
  throw new Error('未闭合对象字面量')
}

function readCatalogEntries() {
  const source = readFileSync('src/demo/component-catalog.ts', 'utf8')
  const marker = 'const RAW_COMPONENT_CATALOG = {'
  const markerIndex = source.indexOf(marker)
  if (markerIndex === -1) {
    throw new Error('未在 component-catalog.ts 中找到 RAW_COMPONENT_CATALOG')
  }
  const openIndex = source.indexOf('{', markerIndex)
  const closeIndex = findMatchingBrace(source, openIndex)
  const entries = []
  let index = openIndex + 1
  while (index < closeIndex) {
    const char = source[index]
    if (/\s|,/.test(char)) {
      index += 1
      continue
    }
    let key
    if (char === "'" || char === '"') {
      const end = skipString(source, index)
      key = source.slice(index + 1, end - 1)
      index = end
    } else {
      let end = index
      while (end < closeIndex && /[A-Za-z0-9_$-]/.test(source[end])) end += 1
      key = source.slice(index, end)
      index = end
    }
    while (index < closeIndex && /\s/.test(source[index])) index += 1
    if (source[index] !== ':') {
      throw new Error(`无法解析组件目录条目：${key}`)
    }
    index += 1
    while (index < closeIndex && /\s/.test(source[index])) index += 1
    if (source[index] !== '{') {
      throw new Error(`组件目录条目 ${key} 缺少对象值`)
    }
    const entryEnd = findMatchingBrace(source, index)
    const block = source.slice(index, entryEnd + 1)
    const tierMatch = /(?:^|\n)\s*tier:\s*'([^']+)'/.exec(block)
    if (!tierMatch) throw new Error(`组件目录条目 ${key} 缺少 tier`)
    entries.push({
      id: key,
      tier: tierMatch[1],
      deprecated: /(?:^|\n)\s*deprecated:\s*\{/.test(block),
    })
    index = entryEnd + 1
  }
  return entries
}

function checkSetEqual(label, listed, expected) {
  const listedSet = new Set(listed)
  const expectedSet = new Set(expected)
  if (listedSet.size !== listed.length) {
    errors.push(`${label} 存在重复条目`)
  }
  const missing = expected.filter((id) => !listedSet.has(id))
  if (missing.length > 0) {
    errors.push(`${label} 缺少公开条目：${missing.join('、')}`)
  }
  const extra = listed.filter((id) => !expectedSet.has(id))
  if (extra.length > 0) {
    errors.push(`${label} 包含非公开或未知条目：${extra.join('、')}`)
  }
}

function checkDeclaredCount(file, pattern, expected, label) {
  const content = readFileSync(file, 'utf8')
  const regex = new RegExp(
    pattern.source,
    pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`,
  )
  let found = false
  let match = regex.exec(content)
  while (match !== null) {
    found = true
    if (Number(match[1]) !== expected) {
      errors.push(`${file} 的「${label}」数量为 ${match[1]}，应为 ${expected}`)
    }
    match = regex.exec(content)
  }
  if (!found) {
    warnings.push(`${file} 未找到「${label}」数量声明，已跳过`)
  }
}

function parseComponentDocSections(markdown) {
  const lines = markdown.split(/\r?\n/)
  const headings = []
  let fenceChar = null
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line)
    if (fenceMatch) {
      const marker = fenceMatch[1]
      if (fenceChar === null) fenceChar = marker[0]
      else if (marker[0] === fenceChar) fenceChar = null
      continue
    }
    if (fenceChar !== null) continue
    const headingMatch = /^##(?!#)\s+(.*?)\s*$/.exec(line)
    if (!headingMatch) continue
    headings.push({
      title: headingMatch[1].replace(/\s+#+\s*$/, '').trim(),
      line: index,
    })
  }

  const sections = {}
  for (let index = 0; index < headings.length; index += 1) {
    const heading = headings[index]
    const next = headings[index + 1]
    const body = lines
      .slice(heading.line + 1, next ? next.line : lines.length)
      .join('\n')
      .trim()
    const normalized = heading.title.replace(/\s+/g, ' ')
    for (const required of REQUIRED_DOC_SECTIONS) {
      if (normalized.startsWith(required) && !(required in sections)) {
        sections[required] = body
      }
    }
  }
  return sections
}

function hasMarkdownTable(section) {
  const lines = section.split(/\r?\n/)
  for (let index = 1; index < lines.length; index += 1) {
    const separator = lines[index].trim()
    if (!separator.includes('|')) continue
    const cells = separator.replace(/^\|/, '').replace(/\|$/, '').split('|')
    if (cells.length < 2) continue
    if (!cells.every((cell) => /^\s*:?-{3,}:?\s*$/.test(cell))) continue
    let headerIndex = index - 1
    while (headerIndex >= 0 && lines[headerIndex].trim() === '')
      headerIndex -= 1
    if (headerIndex >= 0 && lines[headerIndex].includes('|')) return true
  }
  return false
}

function checkComponentDocStructure() {
  const componentsDir = 'docs-site/content/docs/components'
  let checked = 0
  for (const item of registry.items) {
    const file = `${componentsDir}/${item.name}.mdx`
    if (!existsSync(file)) {
      errors.push(`${item.name} 缺少组件文档源文件 ${file}`)
      continue
    }
    checked += 1
    const sections = parseComponentDocSections(readFileSync(file, 'utf8'))
    for (const heading of REQUIRED_DOC_SECTIONS) {
      if (!(heading in sections)) {
        errors.push(`${item.name} 文档缺少二级标题「## ${heading}」`)
        continue
      }
      const body = sections[heading]
      if (body.length < MIN_SECTION_CHARS) {
        errors.push(
          `${item.name} 文档的「## ${heading}」小节为空或内容过短（至少 ${MIN_SECTION_CHARS} 个字符）`,
        )
        continue
      }
      if (heading === '属性' && !hasMarkdownTable(body)) {
        errors.push(`${item.name} 文档的「## 属性」小节缺少 Markdown 表格`)
      }
      if (heading === '安装') {
        const safeName = item.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const installPattern = new RegExp(
          `naerzl/jing-ui/${safeName}(?![a-z0-9-])`,
        )
        if (!installPattern.test(body)) {
          errors.push(
            `${item.name} 文档的「## 安装」小节缺少 naerzl/jing-ui/${item.name} 安装命令`,
          )
        }
      }
    }
  }
  return checked
}

const catalogEntries = readCatalogEntries()
const catalogIds = new Set(catalogEntries.map((entry) => entry.id))
const publicIds = catalogEntries
  .filter((entry) => entry.tier !== 'helper' && !entry.deprecated)
  .map((entry) => entry.id)
const registryNames = registry.items.map((item) => item.name)

for (const name of registryNames) {
  if (!catalogIds.has(name)) {
    errors.push(`registry.json 条目 ${name} 未在组件目录中登记`)
  }
}
for (const id of catalogIds) {
  if (!registryNames.includes(id)) {
    errors.push(`组件目录条目 ${id} 未在 registry.json 中登记`)
  }
}

const meta = JSON.parse(
  readFileSync('docs-site/content/docs/components/meta.json', 'utf8'),
)
if (!Array.isArray(meta.pages)) {
  errors.push('components/meta.json 缺少 pages 数组')
} else {
  const metaItems = meta.pages.filter(
    (page) =>
      typeof page === 'string' && page !== 'index' && !page.startsWith('---'),
  )
  checkSetEqual('components/meta.json', metaItems, publicIds)
}

const llms = readFileSync('docs-site/public/llms.txt', 'utf8')
const llmsHeading = /^##\s+公开分发项[^\n]*$/m.exec(llms)
if (!llmsHeading) {
  errors.push('llms.txt 缺少「## 公开分发项」小节')
} else {
  const countMatch = /(\d+)\s*个/.exec(llmsHeading[0])
  if (countMatch && Number(countMatch[1]) !== publicIds.length) {
    errors.push(
      `llms.txt 公开分发项标题数量为 ${countMatch[1]}，应为 ${publicIds.length}`,
    )
  }
  const rest = llms.slice(llmsHeading.index + llmsHeading[0].length)
  const nextHeading = /^##\s+/m.exec(rest)
  const section = nextHeading ? rest.slice(0, nextHeading.index) : rest
  const listed = [...section.matchAll(/^\s*-\s+`([a-z0-9-]+)`/gm)].map(
    (match) => match[1],
  )
  checkSetEqual('llms.txt 公开分发项', listed, publicIds)
}

checkDeclaredCount(
  'README.md',
  /公开目录展示\s*(\d+)\s*个/,
  publicIds.length,
  '公开目录展示条目数',
)
checkDeclaredCount(
  'README.md',
  /`registry\.json`\s*包含\s*(\d+)\s*个分发项/,
  registry.items.length,
  'registry 分发项总数',
)
checkDeclaredCount(
  'PRODUCT.md',
  /(\d+)\s*个公开展示项/,
  publicIds.length,
  '公开展示项数量',
)
checkDeclaredCount(
  'PRODUCT.md',
  /registry\s*中有\s*(\d+)\s*个分发项/,
  registry.items.length,
  'registry 分发项总数',
)
checkDeclaredCount(
  'docs-site/content/docs/source-inventory.mdx',
  /公开目录（\s*(\d+)\s*个）/,
  publicIds.length,
  '公开目录条目数',
)
const checkedDocPages = checkComponentDocStructure()

function htmlFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name)
    return entry.isDirectory()
      ? htmlFiles(target)
      : entry.name.endsWith('.html')
        ? [target]
        : []
  })
}

let files = []
if (!manifestsOnly) {
  for (const item of registry.items) {
    const file = path.join(dist, 'docs', 'components', item.name, 'index.html')
    if (!existsSync(file)) {
      errors.push(`${item.name} 缺少导出的文档页面`)
      continue
    }
    const html = readFileSync(file, 'utf8')
    const frames = [...html.matchAll(/<iframe[^>]+src="([^"]+)"/g)]
    if (
      !frames.some(
        (match) =>
          new URL(
            match[1].replaceAll('&amp;', '&'),
            'https://jing-ui.local',
          ).searchParams.get('preview') === item.name,
      )
    )
      errors.push(`${item.name} 文档缺少对应的预览入口`)
  }

  files = htmlFiles(path.join(dist, 'docs'))
  for (const file of files) {
    const html = readFileSync(file, 'utf8')
    for (const [tag] of html.matchAll(
      /<(?:a|link|script|img|source|iframe)\b[^>]*>/g,
    )) {
      if (/\brel="(?:preconnect|dns-prefetch)"/.test(tag)) continue
      for (const [, attribute] of tag.matchAll(/(?:href|src)="([^"]+)"/g)) {
        const url = attribute.replaceAll('&amp;', '&')
        if (/^https?:\/\/(?:localhost|127\.0\.0\.1)/.test(url)) {
          errors.push(`${path.relative(dist, file)} 含有本地地址 ${url}`)
          continue
        }
        if (!url.startsWith('/') || url.startsWith('//')) continue
        const pathname = decodeURIComponent(
          new URL(url, 'https://jing-ui.local').pathname,
        )
        if (
          basePath &&
          pathname !== basePath &&
          !pathname.startsWith(`${basePath}/`)
        ) {
          errors.push(
            `${path.relative(dist, file)} 的链接缺少部署前缀：${pathname}`,
          )
          continue
        }
        const target = path.join(dist, pathname.slice(basePath.length))
        if (
          !existsSync(target) ||
          (statSync(target).isDirectory() &&
            !existsSync(path.join(target, 'index.html')))
        )
          errors.push(
            `${path.relative(dist, file)} 引用了不存在的路径 ${pathname}`,
          )
      }
    }
  }

  if (!existsSync(path.join(dist, 'api', 'search')))
    errors.push('缺少静态搜索索引')
  if (!existsSync(path.join(dist, 'llms.txt')))
    errors.push('缺少 llms.txt 索引文件')
}

for (const warning of warnings) console.warn(`提示：${warning}`)
if (errors.length) throw new Error([...new Set(errors)].join('\n'))
if (manifestsOnly) {
  console.log(
    `已验证 ${publicIds.length} 个公开条目、${registry.items.length} 个 registry 分发项、${checkedDocPages} 份组件文档结构与 meta.json / llms.txt 清单一致`,
  )
} else {
  console.log(
    `已验证 ${publicIds.length} 个公开条目清单、${checkedDocPages} 份组件文档结构、${files.length} 个文档页面、${registry.items.length} 个组件预览及静态资源链接`,
  )
}
