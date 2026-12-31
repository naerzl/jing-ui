'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Check, FolderPlus } from 'lucide-react'
import Link from 'next/link'
import { type CSSProperties, useEffect, useRef, useState } from 'react'

type CompositionId = 'list' | 'detail' | 'result' | 'metrics'

type Composition = {
  id: CompositionId
  category: string
  title: string
  description: string
  pieces: string[]
}

const COMPOSITIONS: Composition[] = [
  {
    id: 'list',
    category: '列表页',
    title: '标准列表页',
    description:
      '把查询、筛选、排序、分页与导出收进一条清晰路径，业务表格只关心传入的数据和交互回调。',
    pieces: [
      'PageHeader',
      'FilterBar',
      'DataTable',
      'DateRangePicker',
      'MoneyText',
      'Pagination',
    ],
  },
  {
    id: 'detail',
    category: '详情页',
    title: '标准详情页',
    description:
      '用页头、步骤、描述列表与精度组件把一单业务讲清楚：金额不走浮点，时间与脱敏复制都有固定形态。',
    pieces: [
      'PageHeader',
      'Steps',
      'DescList',
      'CopyableText',
      'MoneyText',
      'TimeText',
    ],
  },
  {
    id: 'result',
    category: '结果页',
    title: '空状态与操作结果',
    description:
      '空状态告诉用户下一步，结果卡说明发生了什么、接下来去哪；成功、失败与等待都保留清楚的动作出口。',
    pieces: ['EmptyState', 'ResultCard', 'Button'],
  },
  {
    id: 'metrics',
    category: '概览页',
    title: '指标概览与变更记录',
    description:
      '指标卡呈现数值与趋势，时间线记录关键变更，确认对话框保护不可逆操作；适合运营与财务概览。',
    pieces: ['MetricCard', 'Timeline', 'ConfirmDialog'],
  },
]

function StatusPill({
  tone,
  children,
}: {
  tone: 'success' | 'info' | 'warning'
  children: React.ReactNode
}) {
  return (
    <span className="mock-status" data-tone={tone}>
      {children}
    </span>
  )
}

function CompositionVisual({ id }: { id: CompositionId }) {
  if (id === 'list') {
    return (
      <div className="mock-window">
        <div className="mock-window-bar">
          <strong>订单管理</strong>
          <span className="mock-btn">新建订单</span>
        </div>
        <div className="mock-filter-row">
          <span className="mock-input">搜索订单号或客户名称</span>
          <span className="mock-input mock-input-short">全部状态</span>
          <span className="mock-btn mock-btn-primary">查询</span>
        </div>
        <div className="mock-table">
          <div className="mock-tr mock-th">
            <span>订单编号</span>
            <span>客户 / 方案</span>
            <span>订单金额</span>
            <span>状态</span>
          </div>
          <div className="mock-tr">
            <code>ORD-…-9841</code>
            <span>星航数据科技</span>
            <span className="mock-num">¥26,800.00</span>
            <StatusPill tone="success">已结算</StatusPill>
          </div>
          <div className="mock-tr">
            <code>ORD-…-9730</code>
            <span>青屿云研发团队</span>
            <span className="mock-num">¥6,990.00</span>
            <StatusPill tone="info">履约中</StatusPill>
          </div>
          <div className="mock-tr">
            <code>ORD-…-9614</code>
            <span>北辰物流集团</span>
            <span className="mock-num">¥128,000.00</span>
            <StatusPill tone="warning">待支付</StatusPill>
          </div>
        </div>
      </div>
    )
  }

  if (id === 'detail') {
    return (
      <div className="mock-window">
        <div className="mock-window-bar">
          <strong>订单详情</strong>
          <StatusPill tone="success">已完成</StatusPill>
        </div>
        <div className="mock-steps">
          <span data-state="done">下单</span>
          <span data-state="done">支付</span>
          <span data-state="current">完成</span>
        </div>
        <div className="mock-desc-grid">
          <div>
            <small>订单编号</small>
            <code>ORD-20261229-9841</code>
          </div>
          <div>
            <small>订单金额</small>
            <strong className="mock-num">¥26,800.00</strong>
          </div>
          <div>
            <small>联系人电话</small>
            <span>138****8899</span>
          </div>
          <div>
            <small>完成时间</small>
            <span>2026-12-29 10:30</span>
          </div>
        </div>
      </div>
    )
  }

  if (id === 'result') {
    return (
      <div className="mock-result-grid">
        <div className="mock-result-card">
          <span className="mock-result-icon" data-tone="success">
            <Check />
          </span>
          <strong>提交成功</strong>
          <p>审批单已进入财务复核队列，预计 1 个工作日内完成。</p>
          <span className="mock-btn">查看审批详情</span>
        </div>
        <div className="mock-result-card">
          <span className="mock-result-icon" data-tone="neutral">
            <FolderPlus />
          </span>
          <strong>还没有创建项目</strong>
          <p>先新建一个项目空间，再邀请协作成员。</p>
          <span className="mock-btn mock-btn-ghost">创建项目</span>
        </div>
      </div>
    )
  }

  return (
    <div className="mock-window">
      <div className="mock-window-bar">
        <strong>运营概览</strong>
        <span className="mock-window-meta">最近 30 天</span>
      </div>
      <div className="mock-metrics-grid">
        <div className="mock-metric">
          <small>月度营收</small>
          <strong className="mock-num">¥268,400</strong>
          <span data-tone="success">较上月 +12.5%</span>
        </div>
        <div className="mock-metric">
          <small>待处理工单</small>
          <strong className="mock-num">18</strong>
          <span data-tone="success">较昨日 -6</span>
        </div>
      </div>
      <div className="mock-timeline">
        <div>
          <span className="mock-dot" />
          导出月度账单
          <code>10:20</code>
        </div>
        <div>
          <span className="mock-dot" />
          财务复核通过
          <code>11:05</code>
        </div>
      </div>
    </div>
  )
}

export function PageStack() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    gsap.registerPlugin(ScrollTrigger)
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-stack-card]')

      cards.forEach((card, index) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => setActive(index),
          onEnterBack: () => setActive(index),
        })

        if (reduceMotion) return
        const inner = card.querySelector<HTMLElement>('.stack-card-inner')
        if (!inner) return

        gsap.fromTo(
          inner,
          { y: 64, scale: 0.96, opacity: 0.55 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: card,
              start: 'top 90%',
              end: 'top 58%',
              scrub: 0.4,
            },
          },
        )

        const nextCard = cards[index + 1]
        if (nextCard) {
          gsap.to(inner, {
            y: -16,
            scale: 0.94,
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top 82%',
              end: 'top 34%',
              scrub: 0.4,
            },
          })
        }
      })
    }, root)

    return () => ctx.revert()
  }, [])

  function goTo(index: number) {
    const card = document.getElementById(
      `composition-${COMPOSITIONS[index].id}`,
    )
    if (!card) return
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    card.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <section
      className="stack-section"
      ref={rootRef}
      aria-labelledby="stack-title"
    >
      <div className="stack-intro">
        <div className="stack-intro-copy">
          <h2 id="stack-title">
            从筛选到结果，
            <br />
            一页一页拼出来。
          </h2>
          <p>
            业务块把高频页面结构拆成可组合的源码。列表、详情、结果与指标概览都能沿同一条路径搭起来，再按业务继续改写。
          </p>
        </div>
        <nav className="stack-steps" aria-label="页面组合章节">
          {COMPOSITIONS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className="stack-step"
              aria-current={active === index ? 'step' : undefined}
              onClick={() => goTo(index)}
            >
              <span className="stack-step-dot" aria-hidden="true" />
              <span className="stack-step-title">{item.title}</span>
              <span className="stack-step-meta">{item.category}</span>
            </button>
          ))}
        </nav>
        <Link href="/docs/blocks/" className="section-link stack-link">
          查看页面组合代码 <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>

      <div className="stack-cards">
        {COMPOSITIONS.map((item, index) => (
          <div
            className="stack-card"
            id={`composition-${item.id}`}
            key={item.id}
            data-stack-card
            style={{ '--stack-index': index } as CSSProperties}
          >
            <article className="stack-card-inner">
              <div className="stack-card-head">
                <div className="stack-card-heading">
                  <span className="stack-card-kind">{item.category}</span>
                  <h3>{item.title}</h3>
                </div>
              </div>
              <p className="stack-card-desc">{item.description}</p>
              <div className="stack-card-pieces">
                {item.pieces.map((piece) => (
                  <code key={piece}>{piece}</code>
                ))}
              </div>
              <div className="stack-visual" aria-hidden="true">
                <CompositionVisual id={item.id} />
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  )
}
