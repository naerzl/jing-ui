import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const SEMVER = '\\d+\\.\\d+\\.\\d+'

const DOC_RULES = [
  {
    file: 'README.md',
    rules: [
      {
        label: '安装命令发布标签',
        pattern: /(?:naerzl\/jing-ui\/[^#\s]+#v)(\d+\.\d+\.\d+)/,
      },
    ],
  },
  {
    file: 'PRODUCT.md',
    rules: [
      {
        label: '当前版本文档声明',
        pattern: /(?:当前版本为\s*`v)(\d+\.\d+\.\d+)/,
      },
    ],
  },
  {
    file: 'docs-site/content/docs/installation.mdx',
    rules: [
      {
        label: '生产环境发布标签建议',
        pattern: /(?:保留\s*\*\*`#v)(\d+\.\d+\.\d+)(?:`\*\*\s*发布标签)/,
      },
      {
        label: '按需组合安装命令',
        pattern: /(?:naerzl\/jing-ui\/[^#\s]+#v)(\d+\.\d+\.\d+)/,
      },
      {
        label: '升级安装提示',
        pattern: /(?:请升级到\s*`#v)(\d+\.\d+\.\d+)(?:`\s*安装)/,
      },
    ],
  },
  {
    file: 'docs-site/content/docs/architecture.mdx',
    rules: [
      {
        label: '发布标签示例',
        pattern: /(?:naerzl\/jing-ui\/[^#\s]+#v)(\d+\.\d+\.\d+)/,
      },
    ],
  },
  {
    file: 'docs-site/content/docs/source-inventory.mdx',
    rules: [
      {
        label: '迭代状态当前版本',
        pattern: /(?:## 迭代状态（`v\d+\.\d+\.\d+` → `v)(\d+\.\d+\.\d+)(?:`）)/,
      },
    ],
  },
  {
    file: 'docs-site/public/llms.txt',
    rules: [
      {
        label: '当前版本文档声明',
        pattern: /(?:当前版本：v)(\d+\.\d+\.\d+)/,
      },
      {
        label: '安装命令发布标签',
        pattern: /(?:naerzl\/jing-ui\/[^#\s]+#v)(\d+\.\d+\.\d+)/,
      },
      {
        label: '内部依赖标签示例',
        pattern: /(?:（如 `#v)(\d+\.\d+\.\d+)(?:`）)/,
      },
    ],
  },
  {
    file: 'docs-site/content/docs/components/pagination.mdx',
    rules: [
      {
        label: '自有依赖版本标签',
        pattern: /(?:naerzl\/jing-ui\/select#v)(\d+\.\d+\.\d+)/,
      },
    ],
  },
  {
    file: 'docs-site/content/docs/components/data-table.mdx',
    rules: [
      {
        label: '自有依赖锁定标签',
        pattern: /(?:均锁定\s*`#v)(\d+\.\d+\.\d+)(?:`\s*，其中)/,
      },
    ],
  },
  {
    file: 'docs-site/content/docs/components/input-count.mdx',
    rules: [
      {
        label: '内部依赖锁定标签',
        pattern: /(?:以\s*`#v)(\d+\.\d+\.\d+)(?:`\s*锁定引用本项)/,
      },
    ],
  },
]

// 版本日志的历史小节不能被自动改写，只校验最新小节是否与 package.json 对齐。
const CHECK_ONLY_LATEST_RULES = [
  {
    file: 'CHANGELOG.md',
    label: '最新变更记录小节',
    pattern: new RegExp(`^## (${SEMVER})\\s*$`, 'm'),
  },
  {
    file: 'docs-site/content/docs/changelog.mdx',
    label: '最新文档更新日志小节',
    pattern: new RegExp(`^## v(${SEMVER})\\s*$`, 'm'),
  },
]

function readFile(root, file, errors) {
  try {
    return readFileSync(path.join(root, file), 'utf8')
  } catch {
    errors.push(`${file} 不存在或无法读取`)
    return null
  }
}

function applyRule(content, rule, version) {
  const regex = new RegExp(rule.pattern.source, 'dg')
  let output = ''
  let cursor = 0
  let changed = false
  let count = 0
  const mismatches = []
  let match
  match = regex.exec(content)
  while (match !== null) {
    count += 1
    const [start, end] = match.indices[1]
    if (match[1] !== version) {
      mismatches.push(match[1])
      output += content.slice(cursor, start) + version
      cursor = end
      changed = true
    }
    if (match[0].length === 0) regex.lastIndex += 1
    match = regex.exec(content)
  }

  if (changed) output += content.slice(cursor)
  else output = content

  return { content: output, changed, count, mismatches }
}

function applyLatestRule(content, rule, version) {
  const match = rule.pattern.exec(content)
  if (!match) return { count: 0, mismatch: null }
  return {
    count: 1,
    mismatch: match[1] === version ? null : match[1],
  }
}

function syncRegistryDeps(content, version) {
  const regex = /"(naerzl\/jing-ui\/[a-z0-9-]+)(?:#[^"]*)?"/g
  let count = 0
  let changed = false
  const next = content.replace(regex, (matched, name) => {
    count += 1
    const expected = `"${name}#v${version}"`
    if (matched !== expected) {
      changed = true
      return expected
    }
    return matched
  })
  return { content: next, changed, count }
}

export function readVersion(root = process.cwd()) {
  const packageJson = JSON.parse(
    readFileSync(path.join(root, 'package.json'), 'utf8'),
  )
  if (typeof packageJson.version !== 'string') {
    throw new Error('package.json 缺少 version 字段')
  }
  return packageJson.version
}

export function runVersionRefSync({
  root = process.cwd(),
  checkOnly = false,
} = {}) {
  const version = readVersion(root)
  const errors = []
  const warnings = []
  const changedFiles = []
  let referenceCount = 0
  let fileCount = 0

  for (const group of DOC_RULES) {
    const content = readFile(root, group.file, errors)
    if (content === null) continue
    fileCount += 1
    let nextContent = content
    let fileChanged = false

    for (const rule of group.rules) {
      const result = applyRule(nextContent, rule, version)
      referenceCount += result.count
      nextContent = result.content
      fileChanged ||= result.changed
      if (result.count === 0) {
        errors.push(`${group.file} 未找到「${rule.label}」的当前版本引用`)
      } else if (result.mismatches.length > 0 && checkOnly) {
        const found = [...new Set(result.mismatches)].map((v) => `v${v}`)
        errors.push(
          `${group.file} 的「${rule.label}」仍为 ${found.join('、')}，应为 v${version}`,
        )
      }
    }

    if (fileChanged && !checkOnly) {
      writeFileSync(path.join(root, group.file), nextContent)
      changedFiles.push(group.file)
    }
  }

  for (const rule of CHECK_ONLY_LATEST_RULES) {
    const content = readFile(root, rule.file, errors)
    if (content === null) continue
    fileCount += 1
    const result = applyLatestRule(content, rule, version)
    if (result.count === 0) {
      const message = `${rule.file} 未找到「${rule.label}」`
      if (checkOnly) errors.push(message)
      else warnings.push(message)
    } else if (result.mismatch) {
      const message = `${rule.file} 的「${rule.label}」为 v${result.mismatch}，应为 v${version}；请先补充对应版本小节`
      if (checkOnly) errors.push(message)
      else warnings.push(message)
    } else {
      referenceCount += 1
    }
  }

  const registryFile = 'registry.json'
  const registryContent = readFile(root, registryFile, errors)
  if (registryContent !== null) {
    fileCount += 1
    const result = syncRegistryDeps(registryContent, version)
    if (result.count === 0) {
      errors.push(`${registryFile} 未找到内部自有依赖`)
    } else {
      referenceCount += result.count
      if (result.changed) {
        if (checkOnly) {
          errors.push(
            `${registryFile} 的内部自有依赖未锁定到 v${version}，请运行 pnpm version:sync 或 pnpm registry:sync`,
          )
        } else {
          JSON.parse(result.content)
          writeFileSync(path.join(root, registryFile), result.content)
          changedFiles.push(registryFile)
        }
      }
    }
  }

  return {
    version,
    errors,
    warnings,
    changedFiles,
    referenceCount,
    fileCount,
  }
}

export function extractChangelogSection(markdown, version) {
  const lines = markdown.split('\n')
  const heading = `## ${version}`
  const start = lines.findIndex((line) => line.trim() === heading)
  if (start === -1) return null
  let end = lines.findIndex(
    (line, index) => index > start && line.startsWith('## '),
  )
  if (end === -1) end = lines.length
  return {
    heading,
    body: lines
      .slice(start + 1, end)
      .join('\n')
      .trim(),
  }
}
