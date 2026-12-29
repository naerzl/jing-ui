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

const ITEMS_TO_INSTALL = [
  'data-table',
  'filter-bar',
  'date-picker',
  'page-header',
  'copyable-text',
  'input',
  'textarea',
  'select',
  'multi-select',
]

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
          '@types/node': '^22.18.12',
          '@types/react': '^18.2.0',
          '@types/react-dom': '^18.2.0',
          tailwindcss: '^3.4.18',
          'tailwindcss-animate': '^1.0.7',
          typescript: '^5.9.3',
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
    path.join(dir, 'tailwind.config.ts'),
    readFileSync(path.join(repoRoot, 'tailwind.config.ts'), 'utf8'),
  )
  writeFileSync(
    path.join(dir, 'postcss.config.js'),
    readFileSync(path.join(repoRoot, 'postcss.config.js'), 'utf8'),
  )
  writeFileSync(
    path.join(dir, 'src/styles.css'),
    readFileSync(path.join(repoRoot, 'src/styles.css'), 'utf8'),
  )
  writeFileSync(
    path.join(dir, 'src/lib/utils.ts'),
    readFileSync(path.join(repoRoot, 'src/lib/utils.ts'), 'utf8'),
  )
}

function writeSmokeUsage(dir) {
  const code = `import { useState } from 'react'
import { DataTable, type ColumnDef } from '@/components/business/data-table'
import { FilterBar, FilterBarItem } from '@/components/business/filter-bar'
import { PageHeader } from '@/components/business/page-header'
import { CopyableText } from '@/components/ui/copyable-text'
import { DatePicker, DateRangePicker, type DateRangeValue } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { MultiSelect } from '@/components/ui/multi-select'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

type Row = { id: string; name: string }
const columns: ColumnDef<Row>[] = [{ key: 'name', title: '名称', dataIndex: 'name' }]

export function SmokeApp() {
  const [date, setDate] = useState<Date | undefined>()
  const [range, setRange] = useState<DateRangeValue | undefined>()
  const [selected, setSelected] = useState<string[]>([])
  const [value, setValue] = useState('')
  return (
    <div>
      <PageHeader title="测试" description="安装冒烟" onBack={() => {}} />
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
      <CopyableText copyText="secret">****</CopyableText>
      <DataTable columns={columns} data={[{ id: '1', name: 'Item' }]} rowKey="id" />
    </div>
  )
}
`
  writeFileSync(path.join(dir, 'src/smoke-check.tsx'), code)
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
  const urls = ITEMS_TO_INSTALL.map((name) => `${started.baseUrl}/${name}.json`)
  await run(shadcnBin, ['add', '--yes', '--overwrite', ...urls], hostDir)
  writeSmokeUsage(hostDir)
  await run(tscBin, ['--noEmit'], hostDir)
  console.log(
    `\n✅ 本地 registry 安装冒烟通过（${ITEMS_TO_INSTALL.length} 个分发项安装与 strict TS 检查成功）`,
  )
} finally {
  if (server) {
    await new Promise((resolve) => server.close(resolve))
  }
  rmSync(tmpRoot, { recursive: true, force: true })
}
