import {
  ArrowUpRight,
  Bot,
  Code2,
  Layers3,
  Palette,
  Terminal,
} from 'lucide-react'
import Link from 'next/link'
import { site } from '@/lib/site'
import {
  COMPONENT_CATALOG,
  LIBRARY_VERSION,
  PUBLIC_COMPONENT_IDS,
} from '../../src/demo/component-catalog'
import { InstallCommand } from './install-command'
import { WorkbenchPreview } from './workbench-preview'

const PILLARS = [
  {
    Icon: Code2,
    title: '源码归属你的项目',
    description:
      '通过 shadcn CLI 直接写入仓库，零黑盒 npm 包锁定，随时按业务需求修改结构与交互。',
  },
  {
    Icon: Palette,
    title: '语义令牌彻底解耦',
    description:
      '全部组件只读取 shadcn CSS 变量与状态语义色，无缝适配明暗模式和任意品牌主色。',
  },
  {
    Icon: Layers3,
    title: '打通中后台闭环',
    description:
      '覆盖筛选、表格、页头、日期范围、金额精度与脱敏复制，直接支撑标准列表页与详情页。',
  },
]

const CATEGORY_DESC: Record<string, string> = {
  表单输入: '带计数与单位的输入、可清空选择、多选、日期范围、标签与数字步进。',
  数据展示:
    '表格原语、描述列表、脱敏复制、高精度金额与时间、时间线、图片预览与指标卡。',
  导航流程: '可访问步骤条与支持不确定总数的分页控制。',
  状态反馈: '语义状态标签、可组合空状态、结果反馈卡片与确认对话框。',
  业务块: '页头、组合式筛选栏与 Schema 驱动业务表格。',
}

export function DocsOverview() {
  const categories = Array.from(
    new Set(PUBLIC_COMPONENT_IDS.map((id) => COMPONENT_CATALOG[id].category)),
  ).map((name) => ({
    name,
    count: PUBLIC_COMPONENT_IDS.filter(
      (id) => COMPONENT_CATALOG[id].category === name,
    ).length,
    description: CATEGORY_DESC[name] ?? '',
    items: PUBLIC_COMPONENT_IDS.filter(
      (id) => COMPONENT_CATALOG[id].category === name,
    ).slice(0, 3),
  }))

  const llmsHref = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/llms.txt`

  return (
    <div className="docs-overview not-prose">
      <section className="hero-panel">
        <div className="hero-grid-bg" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-badge">
            <span className="release-dot" />
            <span>v{LIBRARY_VERSION}</span>
            <span className="hero-badge-sep" aria-hidden="true" />
            <span>{PUBLIC_COMPONENT_IDS.length} 个公开源码组件</span>
            <span className="hero-badge-sep" aria-hidden="true" />
            <span>React 18 · Tailwind 4</span>
          </div>
          <h1 className="hero-title">
            面向中文中后台的
            <br />
            shadcn 源码组件库
          </h1>
          <p className="hero-subtitle">
            在官方 shadcn
            原语之上，补齐高频业务输入、数据展示与列表/详情页组合块。安装即拥有源码，主题、文案与交互均可自由演进。
          </p>
          <div className="hero-cta-row">
            <Link href="/docs/installation/" className="hero-btn-primary">
              <Terminal aria-hidden="true" />
              快速开始
            </Link>
            <Link href="/docs/components/" className="hero-btn-secondary">
              浏览全部组件
              <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link href="/docs/blocks/" className="hero-btn-ghost">
              查看页面组合
            </Link>
          </div>
          <div className="hero-install-wrap">
            <InstallCommand item="data-table" />
          </div>
        </div>
      </section>

      <section className="overview-section">
        <div className="overview-section-head">
          <div>
            <h2>真实可交互工作台</h2>
            <p>
              下方 iframe 直接运行仓库内的 React 18 / Tailwind 4
              分发源码，试试新建订单、展开筛选栏、排序或点击订单号复制。
            </p>
          </div>
          <Link href="/docs/blocks/">
            查看页面组合代码 <ArrowUpRight />
          </Link>
        </div>
        <WorkbenchPreview demoUrl={site.demo} />
      </section>

      <section className="overview-pillars" aria-label="核心特性">
        {PILLARS.map(({ Icon, title, description }) => (
          <div key={title} className="pillar-card">
            <span className="pillar-icon">
              <Icon aria-hidden="true" />
            </span>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        ))}
      </section>

      <section className="overview-section">
        <div className="overview-section-head">
          <div>
            <h2>按分类浏览</h2>
            <p>公开目录已隐藏内部辅助项与废弃项，覆盖 5 类高频场景。</p>
          </div>
          <Link href="/docs/components/">
            进入完整目录 <ArrowUpRight />
          </Link>
        </div>
        <div className="category-grid">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href="/docs/components/"
              className="category-card"
            >
              <div className="category-card-head">
                <strong>{cat.name}</strong>
                <span>{cat.count}</span>
              </div>
              <p>{cat.description}</p>
              <div className="category-card-tags">
                {cat.items.map((id) => (
                  <code key={id}>{id}</code>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="agent-card">
        <div className="agent-card-main">
          <span className="agent-card-icon">
            <Bot aria-hidden="true" />
          </span>
          <div>
            <h3>AI / Agent 友好索引</h3>
            <p>
              提供结构化 <code>llms.txt</code> 与标准 <code>registry.json</code>
              ，方便编码助手准确查询组件分层、依赖与安装命令。
            </p>
          </div>
        </div>
        <div className="agent-card-links">
          <a href={llmsHref} target="_blank" rel="noreferrer">
            打开 llms.txt <ArrowUpRight />
          </a>
          <a
            href={`${site.github}/blob/main/registry.json`}
            target="_blank"
            rel="noreferrer"
          >
            registry.json <ArrowUpRight />
          </a>
        </div>
      </section>
    </div>
  )
}
