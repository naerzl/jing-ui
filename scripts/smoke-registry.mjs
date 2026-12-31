import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'

const repoRoot = process.cwd()
const shadcnBin = path.resolve(repoRoot, 'node_modules/.bin/shadcn')
const tscBin = path.resolve(repoRoot, 'node_modules/.bin/tsc')
const tmpRoot = mkdtempSync(path.join(os.tmpdir(), 'jing-ui-smoke-'))
const registryDir = path.join(tmpRoot, 'r')
const hostDir = path.join(tmpRoot, 'host')
const hostViteBin = path.resolve(hostDir, 'node_modules/.bin/vite')

const ITEMS_TO_INSTALL = [
  // 表单输入
  'input',
  'textarea',
  'select',
  'multi-select',
  'date-picker',
  'tag-input',
  'number-input',
  // 数据展示
  'table',
  'desc-list',
  'copyable-text',
  'money-text',
  'time-text',
  'timeline',
  'image-viewer',
  'metric-card',
  // 导航流程
  'steps',
  'pagination',
  // 状态反馈
  'status-tag',
  'empty-state',
  'result-card',
  'confirm-dialog',
  // 高级交互
  'file-upload',
  'bubble-popover',
  'command-palette',
  // 业务块
  'page-header',
  'filter-bar',
  'data-table',
  'ai-chat',
]

const COMPATIBILITY_ITEMS_TO_INSTALL = [
  'input-count',
  'counted-input',
  'counted-textarea',
]

const registry = JSON.parse(
  readFileSync(path.join(repoRoot, 'registry.json'), 'utf8'),
)
const registryNames = new Set(registry.items.map((item) => item.name))
const allSmokeItems = [...ITEMS_TO_INSTALL, ...COMPATIBILITY_ITEMS_TO_INSTALL]
assert.equal(
  new Set(allSmokeItems).size,
  allSmokeItems.length,
  '冒烟安装列表存在重复条目',
)
for (const name of allSmokeItems) {
  assert.ok(
    registryNames.has(name),
    `冒烟安装列表包含未在 registry.json 注册的条目：${name}`,
  )
}

function run(cmd, args, cwd) {
  console.log(`\n$ ${cmd} ${args.join(' ')}`)
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd,
      stdio: 'inherit',
      env: process.env,
    })
    child.on('error', reject)
    child.on('close', (code) => {
      if (code === 0) resolve()
      else reject(new Error(`${cmd} exited with code ${code}`))
    })
  })
}

async function startServer(dir) {
  const server = http.createServer((req, res) => {
    const reqPath = (req.url ?? '/').split('?')[0].replace(/^\/+/, '')
    const filePath = path.join(dir, reqPath)
    if (!existsSync(filePath)) {
      res.statusCode = 404
      res.end('Not found')
      return
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(readFileSync(filePath))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  return { server, baseUrl: `http://127.0.0.1:${address.port}` }
}

function rewriteInternalDeps(dir, baseUrl) {
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.json')) continue
    const filePath = path.join(dir, file)
    const data = JSON.parse(readFileSync(filePath, 'utf8'))
    if (Array.isArray(data.registryDependencies)) {
      data.registryDependencies = data.registryDependencies.map((dep) => {
        const match = /^naerzl\/jing-ui\/([^#]+)(?:#.*)?$/.exec(dep)
        if (!match) return dep
        return `${baseUrl}/${match[1]}.json`
      })
    }
    writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`)
  }
}

const HOST_STYLES_CSS = `@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
}

:root {
  --radius: 0.5rem;
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --destructive-foreground: oklch(0.985 0 0);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);

  --card: hsl(0 0% 100%);
  --card-foreground: hsl(220 43% 11%);
  --popover: hsl(0 0% 100%);
  --popover-foreground: hsl(220 43% 11%);
  --secondary: hsl(218 24% 95%);
  --secondary-foreground: hsl(220 35% 18%);
  --muted: hsl(220 22% 96%);
  --muted-foreground: hsl(216 18% 39%);
  --accent: hsl(226 88% 96%);
  --accent-foreground: hsl(228 70% 42%);
}

@layer base {
  * {
    @apply border-border;
  }

  body {
    @apply bg-background text-foreground;
  }
}
`

function scaffoldHost(dir) {
  mkdirSync(path.join(dir, 'src/lib'), { recursive: true })
  writeFileSync(
    path.join(dir, 'package.json'),
    JSON.stringify(
      {
        name: 'jing-ui-smoke-host',
        version: '0.0.0',
        private: true,
        type: 'module',
        dependencies: {
          clsx: '^2.1.1',
          react: '^18.2.0',
          'react-dom': '^18.2.0',
          'tailwind-merge': '^3.3.1',
        },
        devDependencies: {
          '@tailwindcss/vite': '^4.3.5',
          '@types/node': '^22.18.12',
          '@types/react': '^18.2.0',
          '@types/react-dom': '^18.2.0',
          '@vitejs/plugin-react': '^6.0.1',
          tailwindcss: '^4.3.5',
          'tw-animate-css': '^1.5.0',
          typescript: '^5.9.3',
          vite: '^8.0.10',
        },
      },
      null,
      2,
    ),
  )
  writeFileSync(
    path.join(dir, 'components.json'),
    readFileSync(path.join(repoRoot, 'components.json'), 'utf8'),
  )
  writeFileSync(
    path.join(dir, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'Bundler',
          jsx: 'react-jsx',
          strict: true,
          skipLibCheck: true,
          noEmit: true,
          esModuleInterop: true,
          baseUrl: '.',
          paths: { '@/*': ['./src/*'] },
        },
        include: ['src'],
      },
      null,
      2,
    ),
  )
  writeFileSync(
    path.join(dir, 'index.html'),
    `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Jing UI Smoke Host</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  )
  writeFileSync(
    path.join(dir, 'vite.config.ts'),
    `import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const root = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [tailwindcss(), react()],
  resolve: {
    alias: { '@': path.join(root, 'src') },
  },
})
`,
  )
  writeFileSync(path.join(dir, 'src/styles.css'), HOST_STYLES_CSS)
  writeFileSync(
    path.join(dir, 'src/lib/utils.ts'),
    readFileSync(path.join(repoRoot, 'src/lib/utils.ts'), 'utf8'),
  )
}

function writeSmokeUsage(dir) {
  const code = `import { useState } from 'react'
import { AIChat } from '@/components/business/ai-chat'
import { DataTable, type ColumnDef } from '@/components/business/data-table'
import { FilterBar, FilterBarItem } from '@/components/business/filter-bar'
import { PageHeader } from '@/components/business/page-header'
import { BubblePopover, BubblePopoverClose } from '@/components/ui/bubble-popover'
import { CommandPalette } from '@/components/ui/command-palette'
import { CopyableText } from '@/components/ui/copyable-text'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { CountedInput } from '@/components/ui/counted-input'
import { CountedTextarea } from '@/components/ui/counted-textarea'
import { DatePicker, DateRangePicker, type DateRangeValue } from '@/components/ui/date-picker'
import { DescList } from '@/components/ui/desc-list'
import { EmptyState } from '@/components/ui/empty-state'
import { FileUpload } from '@/components/ui/file-upload'
import { ImageViewer } from '@/components/ui/image-viewer'
import { Input } from '@/components/ui/input'
import { InputCount } from '@/components/ui/input-count'
import { MetricCard } from '@/components/ui/metric-card'
import { MoneyText } from '@/components/ui/money-text'
import { MultiSelect } from '@/components/ui/multi-select'
import { NumberInput } from '@/components/ui/number-input'
import { Pagination } from '@/components/ui/pagination'
import { ResultCard } from '@/components/ui/result-card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { StatusTag } from '@/components/ui/status-tag'
import { Steps } from '@/components/ui/steps'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TagInput } from '@/components/ui/tag-input'
import { Textarea } from '@/components/ui/textarea'
import { TimeText } from '@/components/ui/time-text'
import { Timeline } from '@/components/ui/timeline'

type Row = { id: string; name: string }
const columns: ColumnDef<Row>[] = [{ key: 'name', title: '名称', dataIndex: 'name' }]

export function SmokeApp() {
  const [date, setDate] = useState<Date | undefined>()
  const [range, setRange] = useState<DateRangeValue | undefined>()
  const [selected, setSelected] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>(['React'])
  const [count, setCount] = useState<number | null>(1)
  const [value, setValue] = useState('')
  return (
    <div>
      <PageHeader title="测试" description="安装冒烟" onBack={() => {}} />
      <Steps
        current={1}
        variant="cards"
        items={[
          { title: '选择组件', description: '查看依赖' },
          { title: '安装源码', description: '写入宿主项目' },
        ]}
      />
      <DescList
        column={2}
        bordered
        items={[
          { label: '产品名称', value: 'Jing UI' },
          { label: '分发方式', value: 'GitHub shadcn registry', span: 2 },
        ]}
      />
      <MoneyText value="12345678901234567890" fromCents />
      <TimeText value={new Date()} mode="both" />
      <Table wrapperClassName="max-h-40">
        <TableHeader>
          <TableRow>
            <TableHead>名称</TableHead>
            <TableHead>说明</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>steps</TableCell>
            <TableCell>流程步骤</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <Pagination page={1} pageSize={10} total={42} onChange={() => {}} />
      <Pagination
        page={1}
        pageSize={20}
        total={0}
        hasNextPage
        onChange={() => {}}
      />
      <FilterBar visibleCount={2} onSubmit={() => {}} onReset={() => {}}>
        <FilterBarItem label="名称">
          <Input showCount maxLength={10} unit="字" />
        </FilterBarItem>
        <FilterBarItem label="说明">
          <Textarea showCount maxLength={50} />
        </FilterBarItem>
        <FilterBarItem label="状态">
          <Select allowClear value={value} onValueChange={setValue}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="ok">正常</SelectItem></SelectContent>
          </Select>
        </FilterBarItem>
        <FilterBarItem label="标签">
          <MultiSelect options={[{ label: 'A', value: 'a' }]} value={selected} onValueChange={setSelected} />
        </FilterBarItem>
        <FilterBarItem label="日期">
          <DatePicker value={date} onChange={setDate} />
        </FilterBarItem>
        <FilterBarItem label="范围">
          <DateRangePicker value={range} onChange={setRange} />
        </FilterBarItem>
      </FilterBar>
      <div>
        <StatusTag tone="success" variant="soft">成功</StatusTag>
        <StatusTag tone="warning" variant="solid">警告</StatusTag>
        <StatusTag tone="danger" variant="outline">危险</StatusTag>
        <StatusTag tone="info" variant="soft">信息</StatusTag>
        <StatusTag tone="primary" variant="solid">主色</StatusTag>
        <StatusTag tone="neutral" variant="outline">中性</StatusTag>
      </div>
      <ResultCard variant="success" title="操作成功" description="默认 fallback 颜色校验" />
      <ResultCard variant="warning" title="警告" />
      <ResultCard variant="danger" title="失败" />
      <ResultCard variant="info" title="提示" />
      <EmptyState title="暂无数据" description="安装冒烟占位" />
      <CopyableText copyText="secret">****</CopyableText>
      <TagInput aria-label="标签" value={tags} onChange={setTags} maxTags={4} />
      <NumberInput aria-label="数量" value={count} onChange={setCount} min={0} max={10} precision={2} />
      <Timeline items={[{ title: '提交', time: '09:30', tone: 'primary' }]} />
      <ImageViewer images={[{ src: '/example.jpg', alt: '示例', title: '示例' }]} columns={2} />
      <MetricCard title="指标" value="123" trend={{ value: '5%', direction: 'up', label: '较上月' }} />
      <ConfirmDialog open={false} onOpenChange={() => {}} title="确认" description="确认操作" onConfirm={() => {}} />
      <FileUpload
        multiple
        accept=".pdf,.png"
        maxSize={1024 * 1024}
        maxFiles={3}
        upload={async (_file, { onProgress }) => {
          onProgress(50)
        }}
        onFilesChange={() => {}}
      />
      <BubblePopover
        trigger={<button type="button">提示</button>}
        title="标题"
        description="说明"
        icon={<span />}
        actions={
          <BubblePopoverClose asChild>
            <button type="button">关闭</button>
          </BubblePopoverClose>
        }
      />
      <CommandPalette
        open={false}
        onOpenChange={() => {}}
        items={[{ id: 'a', label: '命令', group: '分组', onSelect: () => {} }]}
        shortcut="⌘K"
      />
      <AIChat
        messages={[{ id: '1', role: 'assistant', content: '你好', status: 'done' }]}
        onSubmit={() => {}}
        onRegenerate={() => {}}
      />
      <DataTable columns={columns} data={[{ id: '1', name: 'Item' }]} rowKey="id" />
      <InputCount length={3} maxLength={10} layout="inline" />
      <CountedInput defaultValue="兼容" maxLength={10} unit="字" />
      <CountedTextarea defaultValue="兼容" maxLength={20} />
    </div>
  )
}
`
  writeFileSync(path.join(dir, 'src/smoke-check.tsx'), code)
  writeFileSync(
    path.join(dir, 'src/main.tsx'),
    `import { createRoot } from 'react-dom/client'
import './styles.css'
import { SmokeApp } from './smoke-check'

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(<SmokeApp />)
}
`,
  )
}

function hostPathForTarget(target) {
  if (target.startsWith('@ui/')) {
    return path.join(hostDir, 'src/components/ui', target.slice(4))
  }
  if (target.startsWith('@components/business/')) {
    return path.join(
      hostDir,
      'src/components/business',
      target.slice('@components/business/'.length),
    )
  }
  throw new Error(`未知的安装目标：${target}`)
}

function assertInstalledItems() {
  for (const name of allSmokeItems) {
    const item = registry.items.find((entry) => entry.name === name)
    assert.ok(item, `registry.json 缺少条目：${name}`)
    for (const file of item.files) {
      assert.equal(
        existsSync(hostPathForTarget(file.target)),
        true,
        `${name} 未安装文件 ${file.target}`,
      )
    }
  }
}

function assertBuiltHost(dir) {
  assert.equal(
    existsSync(path.join(dir, 'tailwind.config.ts')),
    false,
    '临时宿主项目不应存在 tailwind.config.ts',
  )
  assert.equal(
    existsSync(path.join(dir, 'postcss.config.js')),
    false,
    '临时宿主项目不应存在 postcss.config.js',
  )

  const assetsDir = path.join(dir, 'dist/assets')
  assert.equal(
    existsSync(assetsDir),
    true,
    'vite build 应生成 dist/assets 目录',
  )
  const cssFiles = readdirSync(assetsDir).filter((file) =>
    file.endsWith('.css'),
  )
  assert.ok(cssFiles.length > 0, 'dist/assets 下至少应生成一个 CSS 文件')

  const css = cssFiles
    .map((file) => readFileSync(path.join(assetsDir, file), 'utf8'))
    .join('\n')
  assert.ok(css.trim().length > 0, '编译产出的 CSS 不应为空')
  assert.ok(
    css.includes('.jing-status-tag'),
    '编译产物应包含 .jing-status-tag 样式规则',
  )
  assert.ok(
    css.includes('.jing-result-icon'),
    '编译产物应包含 .jing-result-icon 样式规则',
  )
  assert.ok(
    css.includes('.jing-timeline-marker'),
    '编译产物应包含 .jing-timeline-marker 样式规则',
  )
  assert.ok(
    css.includes('.jing-metric-trend'),
    '编译产物应包含 .jing-metric-trend 样式规则',
  )
  assert.ok(
    css.includes('.jing-upload-progress'),
    '编译产物应包含 .jing-upload-progress 样式规则',
  )
  assert.ok(
    css.includes('.jing-bubble-icon'),
    '编译产物应包含 .jing-bubble-icon 样式规则',
  )
  assert.ok(
    css.includes('minmax(160px'),
    '编译产物应包含 Steps 卡片网格样式规则',
  )
  assert.ok(css.includes('color-mix'), '编译产物应包含 color-mix 表达式')
  assert.ok(css.includes('oklch'), '编译产物应保留宿主项目的 oklch 语义令牌值')
  assert.equal(
    css.includes('hsl(var(--'),
    false,
    '编译产物不应包含非法的 hsl(var(-- 表达式',
  )
  assert.match(
    css,
    /animate-in|@keyframes\s+enter/,
    '编译产物应包含 tw-animate-css 动效规则',
  )
}

let server
try {
  console.log(`正在临时目录构建本地 registry 冒烟环境：${tmpRoot}`)
  await run(shadcnBin, ['build', '-o', registryDir], repoRoot)
  const started = await startServer(registryDir)
  server = started.server
  rewriteInternalDeps(registryDir, started.baseUrl)
  scaffoldHost(hostDir)
  await run('pnpm', ['install', '--prefer-offline'], hostDir)
  const compatibilityUrls = COMPATIBILITY_ITEMS_TO_INSTALL.map(
    (name) => `${started.baseUrl}/${name}.json`,
  )
  await run(
    shadcnBin,
    ['add', '--yes', '--overwrite', ...compatibilityUrls],
    hostDir,
  )
  const publicUrls = ITEMS_TO_INSTALL.map(
    (name) => `${started.baseUrl}/${name}.json`,
  )
  await run(shadcnBin, ['add', '--yes', '--overwrite', ...publicUrls], hostDir)
  assertInstalledItems()
  writeSmokeUsage(hostDir)
  await run(tscBin, ['--noEmit'], hostDir)
  await run(hostViteBin, ['build'], hostDir)
  assertBuiltHost(hostDir)
  console.log(
    `\n✅ 本地 registry 安装冒烟通过（${ITEMS_TO_INSTALL.length} 个公开分发项 + ${COMPATIBILITY_ITEMS_TO_INSTALL.length} 个非公开兼容项安装、strict TS 检查与 Tailwind CSS 4 编译校验成功）`,
  )
} finally {
  if (server) {
    await new Promise((resolve) => server.close(resolve))
  }
  rmSync(tmpRoot, { recursive: true, force: true })
}
