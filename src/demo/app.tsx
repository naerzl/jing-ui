import {
  ArrowUpRight,
  Check,
  Clipboard,
  Github,
  Monitor,
  Moon,
  Search,
  Sun,
} from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  type AccentColor,
  type ColorMode,
  ThemeProvider,
  useTheme,
} from '@/theme/theme-provider'
import {
  COMPONENT_CATALOG,
  type ComponentId,
  isComponentId,
  LIBRARY_VERSION,
  PUBLIC_COMPONENT_IDS,
} from './component-catalog'
import { ComponentExample } from './component-examples'
import { docPageUrl, docsUrl } from './docs-url'
import { PreviewCanvas } from './preview-canvas'
import { WorkbenchExample } from './workbench-example'

const ACCENTS: { id: AccentColor; label: string; color: string }[] = [
  { id: 'cobalt', label: '钴蓝', color: '#2f56ea' },
  { id: 'orange', label: '橘红', color: '#de5b21' },
  { id: 'forest', label: '森林绿', color: '#1c7e5a' },
  { id: 'violet', label: '紫罗兰', color: '#7045cc' },
]

const MODES: { id: ColorMode; label: string; icon: ReactNode }[] = [
  { id: 'light', label: '浅色', icon: <Sun className="size-3.5" /> },
  { id: 'dark', label: '深色', icon: <Moon className="size-3.5" /> },
  { id: 'system', label: '跟随系统', icon: <Monitor className="size-3.5" /> },
]

const PM_COMMANDS = {
  pnpm: 'pnpm dlx shadcn@latest add',
  npm: 'npx shadcn@latest add',
  bun: 'bunx --bun shadcn@latest add',
} as const

type PackageManager = keyof typeof PM_COMMANDS

function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2 font-semibold tracking-tight text-foreground">
      <svg
        viewBox="0 0 28 28"
        aria-hidden="true"
        className="size-6 text-primary"
      >
        <path
          d="M6 5h6v13a7 7 0 0 1-7 7v-6a1 1 0 0 0 1-1V5Z"
          fill="currentColor"
        />
        <path
          d="M16 5h6v6h-6zM16 15h6v10h-6z"
          fill="currentColor"
          opacity=".42"
        />
      </svg>
      <span className="text-[17px]">
        jing<span className="px-0.5 text-primary">/</span>ui
      </span>
    </span>
  )
}

function CopyButton({
  value,
  label = '复制',
  className,
}: {
  value: string
  label?: string
  className?: string
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  useEffect(() => {
    if (status === 'idle') return
    const timeout = window.setTimeout(() => setStatus('idle'), 1800)
    return () => window.clearTimeout(timeout)
  }, [status])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('copied')
    } catch {
      setStatus('error')
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
        status === 'copied' && 'text-primary',
        className,
      )}
      aria-label={status === 'copied' ? '已复制' : label}
    >
      {status === 'copied' ? (
        <Check className="size-3.5" />
      ) : (
        <Clipboard className="size-3.5" />
      )}
      <span aria-live="polite">
        {status === 'copied'
          ? '已复制'
          : status === 'error'
            ? '复制失败'
            : label}
      </span>
    </button>
  )
}

function HeaderThemeControls() {
  const { mode, accent, setMode, setAccent } = useTheme()
  return (
    <div className="flex items-center gap-2.5">
      <fieldset className="hidden items-center gap-1 sm:flex">
        <legend className="sr-only">主题色</legend>
        {ACCENTS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setAccent(option.id)}
            aria-label={`${option.label}主题`}
            aria-pressed={accent === option.id}
            title={option.label}
            className={cn(
              'grid size-5 place-items-center rounded-full border border-transparent transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
              accent === option.id && 'border-primary',
            )}
          >
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: option.color }}
            />
          </button>
        ))}
      </fieldset>
      <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />
      <fieldset className="flex items-center gap-0.5 rounded-md border border-border bg-card p-0.5">
        <legend className="sr-only">明暗模式</legend>
        {MODES.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setMode(option.id)}
            aria-label={option.label}
            aria-pressed={mode === option.id}
            title={option.label}
            className={cn(
              'grid size-6 place-items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
              mode === option.id && 'bg-muted text-foreground',
            )}
          >
            {option.icon}
          </button>
        ))}
      </fieldset>
    </div>
  )
}

function HeroInstallBar() {
  const [pm, setPm] = useState<PackageManager>('pnpm')
  const command = `${PM_COMMANDS[pm]} naerzl/jing-ui/data-table#v${LIBRARY_VERSION}`

  return (
    <div className="mx-auto mt-6 w-full max-w-xl overflow-hidden rounded-lg border border-border bg-card text-left">
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-1.5">
        <div
          className="flex items-center gap-1"
          role="tablist"
          aria-label="包管理器"
        >
          {(Object.keys(PM_COMMANDS) as PackageManager[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={pm === key}
              onClick={() => setPm(key)}
              className={cn(
                'rounded-sm px-2 py-0.5 font-mono text-[11px] font-medium transition-colors',
                pm === key
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {key}
            </button>
          ))}
        </div>
        <CopyButton
          value={command}
          label="复制"
          className="py-0.5 text-[11px]"
        />
      </div>
      <pre className="overflow-x-auto px-3.5 py-2.5 font-mono text-xs text-foreground">
        <code>{command}</code>
      </pre>
    </div>
  )
}

function Specimen({ name }: { name: ComponentId }) {
  const component = COMPONENT_CATALOG[name]
  const command = `pnpm dlx shadcn@latest add naerzl/jing-ui/${name}#v${LIBRARY_VERSION}`
  return (
    <section id={name} className="scroll-mt-24">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{component.category}</span>
            {component.tier === 'override' ? (
              <span className="rounded-full border border-primary/30 bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-foreground">
                覆写官方原语
              </span>
            ) : null}
            {component.tier === 'business' &&
            component.category !== '业务块' ? (
              <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-foreground">
                业务块
              </span>
            ) : null}
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {component.title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {component.description}
          </p>
        </div>
        <a
          href={docPageUrl(`components/${name}`)}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          查看文档 <ArrowUpRight className="size-3.5" />
        </a>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex min-h-48 items-center justify-center p-5 sm:p-8">
          <ComponentExample name={name} />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/40 px-4 py-2.5">
          <code className="overflow-x-auto whitespace-nowrap font-mono text-[11px] text-foreground">
            {command}
          </code>
          <CopyButton value={command} label="复制命令" />
        </div>
      </div>

      <details className="mt-2.5 overflow-hidden rounded-lg border border-border bg-card">
        <summary className="cursor-pointer select-none px-4 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          查看示例源码
        </summary>
        <div className="flex justify-end border-t border-border bg-muted/30 px-3 py-1.5">
          <CopyButton value={component.code} label="复制代码" />
        </div>
        <pre className="overflow-auto px-4 pb-4 pt-2 font-mono text-xs leading-6 text-muted-foreground">
          <code>{component.code}</code>
        </pre>
      </details>
    </section>
  )
}

function Catalog() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部')
  const categories = [
    '全部',
    ...Array.from(
      new Set(PUBLIC_COMPONENT_IDS.map((id) => COMPONENT_CATALOG[id].category)),
    ),
  ]

  const visibleIds = PUBLIC_COMPONENT_IDS.filter((id) => {
    const info = COMPONENT_CATALOG[id]
    const matchCategory = category === '全部' || info.category === category
    const q = query.trim().toLowerCase()
    const matchQuery =
      !q || `${id} ${info.title} ${info.description}`.toLowerCase().includes(q)
    return matchCategory && matchQuery
  })

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex items-center gap-6">
            <a href="#top" aria-label="Jing UI 演示站首页">
              <BrandMark />
            </a>
            <nav
              aria-label="主导航"
              className="hidden items-center gap-5 text-sm text-muted-foreground md:flex"
            >
              <a
                className="transition-colors hover:text-foreground"
                href={docsUrl}
              >
                文档
              </a>
              <a
                className="transition-colors hover:text-foreground"
                href={docPageUrl('installation')}
              >
                快速开始
              </a>
              <a
                className="transition-colors hover:text-foreground"
                href={docPageUrl('components')}
              >
                组件目录
              </a>
              <a
                className="transition-colors hover:text-foreground"
                href={docPageUrl('blocks')}
              >
                页面组合
              </a>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-border bg-card px-2 py-0.5 font-mono text-[11px] text-muted-foreground sm:inline-flex">
              v{LIBRARY_VERSION}
            </span>
            <HeaderThemeControls />
            <a
              href="https://github.com/naerzl/jing-ui"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub 仓库"
              className="grid size-8 place-items-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-card hover:text-foreground"
            >
              <Github className="size-4" />
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="overflow-x-clip">
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="workbench-grid-bg pointer-events-none absolute inset-0"
          />
          <div className="relative mx-auto max-w-[1440px] px-4 pb-12 pt-14 text-center md:px-8 md:pb-16 md:pt-20">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" />
              <span>v{LIBRARY_VERSION}</span>
              <span className="text-border">|</span>
              <span>{PUBLIC_COMPONENT_IDS.length} 个公开源码组件</span>
            </div>
            <h1 className="mx-auto max-w-3xl text-3xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
              面向中文中后台的
              <br className="hidden sm:block" />
              shadcn 源码组件库
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-[15px]">
              补齐官方原语缺失的高频表单、数据展示、高级交互与业务块。通过
              GitHub Registry 一键安装源码，完全归属你的项目自由定制。
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href={docPageUrl('installation')}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                快速开始
              </a>
              <a
                href={docPageUrl('components')}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                浏览组件文档 <ArrowUpRight className="size-3.5" />
              </a>
            </div>
            <HeroInstallBar />

            <div className="mx-auto mt-10 max-w-6xl overflow-hidden rounded-xl border border-border bg-card shadow-xs">
              <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex shrink-0 gap-1.5" aria-hidden="true">
                    <span className="size-2.5 rounded-full bg-border" />
                    <span className="size-2.5 rounded-full bg-border" />
                    <span className="size-2.5 rounded-full bg-border" />
                  </span>
                  <span className="ml-1 truncate font-mono text-[11px]">
                    workbench/orders.tsx
                  </span>
                </div>
                <span className="hidden shrink-0 text-[11px] sm:inline">
                  全部使用分发源码实时渲染
                </span>
              </div>
              <div className="p-3 sm:p-4">
                <WorkbenchExample />
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 md:px-8 lg:grid-cols-[210px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <nav
              aria-label="组件目录"
              className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-auto pb-8"
            >
              {Array.from(
                new Set(
                  PUBLIC_COMPONENT_IDS.map(
                    (name) => COMPONENT_CATALOG[name].category,
                  ),
                ),
              ).map((group) => (
                <div className="mb-5" key={group}>
                  <p className="mb-1.5 px-2 text-xs font-semibold text-foreground">
                    {group}
                  </p>
                  {PUBLIC_COMPONENT_IDS.filter(
                    (name) => COMPONENT_CATALOG[name].category === group,
                  ).map((name) => (
                    <a
                      href={`#${name}`}
                      key={name}
                      className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                    >
                      <span className="truncate">
                        {COMPONENT_CATALOG[name].title}
                      </span>
                      {COMPONENT_CATALOG[name].tier === 'override' ? (
                        <span
                          className="size-1.5 shrink-0 rounded-full bg-primary"
                          title="覆写官方原语"
                        />
                      ) : null}
                    </a>
                  ))}
                </div>
              ))}
            </nav>
          </aside>

          <div className="min-w-0">
            <div className="mb-8 flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-ring/20">
                <Search className="size-4 shrink-0 text-muted-foreground" />
                <span className="sr-only">搜索组件</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="搜索组件名称、用途或 slug…"
                  className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-hidden placeholder:text-muted-foreground"
                />
              </label>
              <fieldset className="flex flex-wrap items-center gap-1.5">
                <legend className="sr-only">按分类筛选</legend>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={category === cat}
                    className={cn(
                      'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                      category === cat
                        ? 'border-primary/40 bg-accent text-accent-foreground'
                        : 'border-border bg-background text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </fieldset>
            </div>

            {visibleIds.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-card py-16 text-center">
                <p className="text-sm text-muted-foreground">
                  没有找到匹配的组件。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setCategory('全部')
                  }}
                  className="mt-3 text-xs font-medium text-primary underline underline-offset-4"
                >
                  清除筛选条件
                </button>
              </div>
            ) : (
              <div className="grid gap-12">
                {visibleIds.map((name) => (
                  <Specimen key={name} name={name} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-border bg-card px-4 py-8 text-center text-xs text-muted-foreground md:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <span>Jing UI · MIT License · React 18 & Tailwind CSS 4 基线</span>
          <div className="flex items-center gap-4">
            <a className="hover:text-foreground" href={docsUrl}>
              文档站
            </a>
            <a className="hover:text-foreground" href={docPageUrl('changelog')}>
              更新日志
            </a>
            <a
              className="hover:text-foreground"
              href="https://github.com/naerzl/jing-ui"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

function LegacyDocsRedirect({ slug }: { slug: string }) {
  const target =
    slug === 'architecture' ||
    slug === 'theming' ||
    slug === 'source-inventory' ||
    slug === 'contributing' ||
    slug === 'installation' ||
    slug === 'blocks' ||
    slug === 'changelog' ||
    (slug.startsWith('components/') &&
      isComponentId(slug.slice('components/'.length)))
      ? docPageUrl(slug)
      : docsUrl
  useEffect(() => {
    window.location.replace(target)
  }, [target])
  return (
    <main className="p-8 text-sm">
      <a href={target}>正在打开文档，点击这里继续。</a>
    </main>
  )
}

export function App() {
  const params = new URLSearchParams(window.location.search)
  const preview = params.get('preview')
  const mode = params.get('mode')
  const accent = params.get('accent')
  const initialMode = mode === 'light' || mode === 'dark' ? mode : undefined
  const initialAccent =
    accent === 'cobalt' ||
    accent === 'orange' ||
    accent === 'forest' ||
    accent === 'violet'
      ? accent
      : undefined
  if (preview !== null)
    return (
      <ThemeProvider
        initialMode={initialMode}
        initialAccent={initialAccent}
        persist={false}
      >
        {preview === 'workbench' || isComponentId(preview) ? (
          <PreviewCanvas name={preview} />
        ) : (
          <main className="p-8 text-sm">
            未找到预览组件。
            <a className="ml-2 text-primary" href={docsUrl}>
              查看组件目录
            </a>
          </main>
        )}
      </ThemeProvider>
    )
  const legacyDoc = params.get('doc')
  if (legacyDoc) return <LegacyDocsRedirect slug={legacyDoc} />
  return (
    <ThemeProvider>
      <Catalog />
    </ThemeProvider>
  )
}
