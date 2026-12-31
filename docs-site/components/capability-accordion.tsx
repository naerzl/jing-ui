'use client'

import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CircleCheck,
  Code2,
  FileCode2,
  FileJson2,
  FileText,
  Layers3,
  type LucideIcon,
  Palette,
  SlidersHorizontal,
  Table2,
} from 'lucide-react'
import Link from 'next/link'
import {
  Fragment,
  type KeyboardEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react'

type Capability = {
  id: string
  title: string
  lead: string
  description: string
  linkLabel: string
  href: string
  external?: boolean
  Icon: LucideIcon
  visual: 'source' | 'tokens' | 'loop' | 'agent'
}

const CAPABILITIES: Capability[] = [
  {
    id: 'source',
    title: '源码归你',
    lead: '安装不是依赖，是写入。',
    description:
      'shadcn CLI 把组件源码直接写进你的仓库，没有黑盒包锁定。结构、样式与交互都能按业务改写，升级时按需对比合并。',
    linkLabel: '查看分发方式',
    href: '/docs/architecture/',
    Icon: Code2,
    visual: 'source',
  },
  {
    id: 'tokens',
    title: '令牌解耦',
    lead: '一套源码，跟着宿主主题走。',
    description:
      '分发组件只读取 shadcn 语义令牌与状态语义色。明暗模式与钴蓝、橘红、森林绿、紫罗兰四套主色，切换时都不需要改组件。',
    linkLabel: '查看主题契约',
    href: '/docs/theming/',
    Icon: Palette,
    visual: 'tokens',
  },
  {
    id: 'loop',
    title: '中后台闭环',
    lead: '从筛选到结果，不必从零拼。',
    description:
      '覆盖筛选栏、数据表格、描述列表、日期范围、金额精度、文件上传与 AI 对话，支撑列表页、详情页与智能助手场景。',
    linkLabel: '查看页面组合',
    href: '/docs/blocks/',
    Icon: Layers3,
    visual: 'loop',
  },
  {
    id: 'agent',
    title: 'Agent 可读',
    lead: '让编码助手查得到、装得对。',
    description:
      '仓库提供结构化 llms.txt 与标准 registry.json，组件分层、依赖与安装命令都有明确来源，便于编码助手准确检索与组合。',
    linkLabel: '打开 llms.txt',
    href: '__LLMS__',
    external: true,
    Icon: Bot,
    visual: 'agent',
  },
]

function SourceVisual() {
  return (
    <div className="cap-visual cap-visual-source" aria-hidden="true">
      <div className="cap-editor">
        <div className="cap-editor-bar">
          <span className="cap-editor-dots">
            <i />
            <i />
            <i />
          </span>
          <code>src/components/business/data-table.tsx</code>
          <span className="cap-editor-state">写入宿主项目</span>
        </div>
        <div className="cap-editor-code">
          <div>
            <span className="cap-code-line-no">01</span>
            <code>
              <b>export function</b> OrderList() {'{'}
            </code>
          </div>
          <div>
            <span className="cap-code-line-no">02</span>
            <code>
              {'  '}
              <b>return</b> &lt;DataTable columns={'{columns}'} data={'{rows}'}{' '}
              /&gt;
            </code>
          </div>
          <div>
            <span className="cap-code-line-no">03</span>
            <code>{'}'}</code>
          </div>
        </div>
      </div>
      <div className="cap-chip-row">
        <span>可读</span>
        <span>可改</span>
        <span>可回滚</span>
      </div>
    </div>
  )
}

function TokenVisual() {
  const swatches = [
    { label: '主色', token: '--primary', color: 'var(--color-fd-primary)' },
    { label: '成功', token: '--success', color: 'var(--docs-success)' },
    { label: '警告', token: '--warning', color: 'var(--docs-warning)' },
    { label: '信息', token: '--info', color: 'var(--docs-info)' },
  ]
  return (
    <div className="cap-visual cap-visual-tokens" aria-hidden="true">
      <div className="cap-swatch-grid">
        {swatches.map((swatch) => (
          <div className="cap-swatch-card" key={swatch.token}>
            <i style={{ background: swatch.color }} />
            <strong>{swatch.label}</strong>
            <code>{swatch.token}</code>
          </div>
        ))}
      </div>
      <div className="cap-chip-row">
        <span>明暗模式</span>
        <span>钴蓝</span>
        <span>橘红</span>
        <span>森林绿</span>
        <span>紫罗兰</span>
      </div>
    </div>
  )
}

function LoopVisual() {
  const stages = [
    {
      Icon: SlidersHorizontal,
      title: '筛选',
      detail: '关键词 · 状态 · 日期',
    },
    { Icon: Table2, title: '列表', detail: '排序 · 选择 · 分页' },
    { Icon: FileText, title: '详情', detail: '步骤 · 描述 · 复制' },
    { Icon: CircleCheck, title: '结果', detail: '成功 · 失败 · 空状态' },
  ]
  return (
    <div className="cap-visual cap-visual-loop" aria-hidden="true">
      <div className="cap-loop-track">
        {stages.map(({ Icon, title, detail }, index) => (
          <Fragment key={title}>
            <div className="cap-loop-step">
              <span className="cap-loop-icon">
                <Icon />
              </span>
              <strong>{title}</strong>
              <span>{detail}</span>
            </div>
            {index < stages.length - 1 ? (
              <ArrowRight className="cap-loop-arrow" />
            ) : null}
          </Fragment>
        ))}
      </div>
      <div className="cap-chip-row">
        <span>PageHeader</span>
        <span>FilterBar</span>
        <span>DataTable</span>
        <span>DescList</span>
        <span>ResultCard</span>
      </div>
    </div>
  )
}

function AgentVisual() {
  return (
    <div className="cap-visual cap-visual-agent" aria-hidden="true">
      <div className="cap-agent-file">
        <span className="cap-agent-icon">
          <FileCode2 />
        </span>
        <div>
          <code>llms.txt</code>
          <span>组件分层、依赖关系与安装说明</span>
        </div>
        <span className="cap-agent-badge">结构化索引</span>
      </div>
      <div className="cap-agent-file">
        <span className="cap-agent-icon">
          <FileJson2 />
        </span>
        <div>
          <code>registry.json</code>
          <span>分发项清单与 registryDependencies</span>
        </div>
        <span className="cap-agent-badge">分发清单</span>
      </div>
    </div>
  )
}

const VISUALS: Record<Capability['visual'], () => ReactNode> = {
  source: SourceVisual,
  tokens: TokenVisual,
  loop: LoopVisual,
  agent: AgentVisual,
}

export function CapabilityAccordion() {
  const [active, setActive] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const llmsHref = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/llms.txt`
  const activeCapability = CAPABILITIES[active]

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const lastIndex = CAPABILITIES.length - 1
    let next: number | null = null
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      next = index === lastIndex ? 0 : index + 1
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      next = index === 0 ? lastIndex : index - 1
    } else if (event.key === 'Home') {
      next = 0
    } else if (event.key === 'End') {
      next = lastIndex
    }
    if (next === null) return
    event.preventDefault()
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="cap-console">
      <div className="cap-rail" role="tablist" aria-label="核心能力">
        {CAPABILITIES.map((item, index) => {
          const isActive = active === index
          const Icon = item.Icon
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              id={`cap-tab-${item.id}`}
              role="tab"
              aria-selected={isActive}
              aria-controls={`cap-panel-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              className="cap-tab"
              data-active={isActive ? 'true' : 'false'}
              onClick={() => setActive(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className="cap-tab-icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="cap-tab-copy">
                <span className="cap-tab-title">{item.title}</span>
                <span className="cap-tab-lead">{item.lead}</span>
              </span>
              <ArrowRight className="cap-tab-arrow" aria-hidden="true" />
            </button>
          )
        })}
      </div>

      <div className="cap-stage">
        {CAPABILITIES.map((item, index) => {
          const isActive = active === index
          const Visual = VISUALS[item.visual]
          const Icon = item.Icon
          const href = item.href === '__LLMS__' ? llmsHref : item.href
          return (
            <section
              key={item.id}
              id={`cap-panel-${item.id}`}
              className="cap-panel"
              role="tabpanel"
              aria-labelledby={`cap-tab-${item.id}`}
              hidden={!isActive}
              data-active={isActive ? 'true' : 'false'}
            >
              <div className="cap-panel-head">
                <span className="cap-panel-icon" aria-hidden="true">
                  <Icon />
                </span>
                <div>
                  <h3>{item.lead}</h3>
                  <p>{item.description}</p>
                </div>
              </div>
              <Visual />
              {item.external ? (
                <a
                  className="section-link cap-link"
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${item.linkLabel}，在新窗口打开`}
                >
                  {item.linkLabel} <ArrowUpRight aria-hidden="true" />
                </a>
              ) : (
                <Link className="section-link cap-link" href={href}>
                  {item.linkLabel} <ArrowUpRight aria-hidden="true" />
                </Link>
              )}
            </section>
          )
        })}
      </div>
      <span className="sr-only" aria-live="polite">
        当前能力：{activeCapability.title}
      </span>
    </div>
  )
}
