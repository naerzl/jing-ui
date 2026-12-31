'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowRight,
  ArrowUpRight,
  Copy,
  MousePointerClick,
  SlidersHorizontal,
  Terminal,
} from 'lucide-react'
import Link from 'next/link'
import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
} from 'react'
import { site } from '@/lib/site'
import {
  COMPONENT_CATALOG,
  LIBRARY_VERSION,
  PUBLIC_COMPONENT_IDS,
} from '../../src/demo/component-catalog'
import { Brand } from './brand'
import { CapabilityAccordion } from './capability-accordion'
import { ComponentMarquee } from './component-marquee'
import { InstallCommand } from './install-command'
import { PageStack } from './page-stack'
import { SpecimenDeck } from './specimen-deck'
import { WorkbenchPreview } from './workbench-preview'

const CATEGORY_DESC: Record<string, string> = {
  表单输入: '带计数与单位的输入、可清空选择、多选、日期范围、标签与数字步进。',
  数据展示:
    '表格原语、描述列表、脱敏复制、高精度金额与时间、时间线、图片预览与指标卡。',
  导航流程: '可访问步骤条与支持不确定总数的分页控制。',
  状态反馈: '语义状态标签、可组合空状态、结果反馈卡片与确认对话框。',
  业务块: '页头、组合式筛选栏与 Schema 驱动业务表格。',
  高级交互: '文件上传队列、气泡弹窗、命令面板与支持流式输出的 AI 对话面板。',
}

const WORKBENCH_NOTES = [
  {
    Icon: MousePointerClick,
    label: '新建模拟订单',
    detail: '点击工作台右上角按钮，观察表格与分页同步更新。',
  },
  {
    Icon: SlidersHorizontal,
    label: '组合筛选条件',
    detail: '展开筛选栏，叠加关键词、订单状态与日期范围。',
  },
  {
    Icon: Copy,
    label: '验证复制反馈',
    detail: '点击订单号即可复制，状态与提示会即时响应。',
  },
]

const CATEGORIES = Array.from(
  new Set(PUBLIC_COMPONENT_IDS.map((id) => COMPONENT_CATALOG[id].category)),
).map((name) => {
  const ids = PUBLIC_COMPONENT_IDS.filter(
    (id) => COMPONENT_CATALOG[id].category === name,
  )
  return {
    name,
    count: ids.length,
    description: CATEGORY_DESC[name] ?? '',
    items: ids.slice(0, 3),
  }
})

export function DocsOverview() {
  const rootRef = useRef<HTMLDivElement>(null)
  const llmsHref = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/llms.txt`

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    gsap.registerPlugin(ScrollTrigger)
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (reduceMotion) return

    const ctx = gsap.context(() => {
      const intro = gsap.timeline({
        defaults: { ease: 'expo.out' },
        delay: 0.08,
      })
      intro
        .from('.hero-copy > *', {
          y: 28,
          opacity: 0,
          duration: 0.85,
          stagger: 0.075,
        })
        .from(
          '[data-specimen-layer] .specimen-layer-inner',
          {
            y: 42,
            opacity: 0,
            scale: 0.94,
            duration: 1,
            stagger: 0.09,
          },
          0.16,
        )
        .from('.docs-marquee', { opacity: 0, duration: 0.6 }, 0.5)

      gsap.to('.hero-grid', {
        yPercent: 9,
        ease: 'none',
        scrollTrigger: {
          trigger: '.home-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      gsap.fromTo(
        '.workbench-shell',
        { y: 48, scale: 0.9, opacity: 0.4 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.workbench-section',
            start: 'top 82%',
            end: 'top 24%',
            scrub: 0.5,
          },
        },
      )

      gsap.to('.workbench-shell', {
        scale: 0.96,
        opacity: 0.42,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '.workbench-section',
          start: 'bottom 28%',
          end: 'bottom 4%',
          scrub: 0.5,
        },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root || typeof ResizeObserver === 'undefined') return
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    })
    observer.observe(root)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  function handleTilePointerMove(event: ReactPointerEvent<HTMLAnchorElement>) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty(
      '--spot-x',
      `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`,
    )
    event.currentTarget.style.setProperty(
      '--spot-y',
      `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`,
    )
  }

  return (
    <div className="docs-overview not-prose" ref={rootRef}>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="hero-backdrop" aria-hidden="true">
          <div className="hero-grid" />
          <div className="hero-glow" />
        </div>
        <div className="hero-inner">
          <div className="hero-copy">
            <h1 className="hero-title" id="home-title">
              <span className="hero-line">为中文中后台，</span>
              <span className="hero-line">造一套顺手的组件。</span>
            </h1>
            <p className="hero-subtitle">
              在官方 shadcn 原语之上，补齐高频输入、数据展示、高级交互与页面
              组合块。安装即拥有源码，主题、文案与交互都能随项目继续生长。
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
            </div>
            <div className="hero-install-wrap">
              <InstallCommand item="data-table" />
            </div>
            <p className="hero-footnote">
              MIT 许可 · 源码写入你的仓库 · React 18 / Tailwind CSS 4
            </p>
          </div>
          <div className="hero-stage">
            <SpecimenDeck />
          </div>
        </div>
      </section>

      <ComponentMarquee />

      <div className="home-body">
        <section
          className="home-section workbench-section"
          aria-labelledby="workbench-title"
        >
          <div className="section-head">
            <div className="section-head-copy">
              <h2 id="workbench-title">不用想象，直接上手。</h2>
              <p>
                下方 iframe
                直接运行仓库内的分发源码。试着筛选订单、切换预览宽度、按金额排序，或点击订单号复制。
              </p>
            </div>
            <Link href="/docs/blocks/" className="section-link">
              查看页面组合代码 <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
          <div className="workbench-shell">
            <WorkbenchPreview demoUrl={site.demo} />
          </div>
          <ul className="workbench-notes" aria-label="工作台操作提示">
            {WORKBENCH_NOTES.map(({ Icon, label, detail }) => (
              <li key={label}>
                <span className="workbench-note-icon" aria-hidden="true">
                  <Icon />
                </span>
                <span className="workbench-note-copy">
                  <strong>{label}</strong>
                  <span>{detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="home-section capability-section"
          aria-labelledby="capability-title"
        >
          <div className="section-head">
            <div className="section-head-copy">
              <h2 id="capability-title">好用的组件，首先得好改。</h2>
              <p>
                从安装方式、主题令牌到页面闭环与 Agent
                索引，所有设计都围绕「源码属于宿主项目」展开。
              </p>
            </div>
          </div>
          <CapabilityAccordion />
        </section>

        <section
          className="home-section category-section"
          aria-labelledby="category-title"
        >
          <div className="section-head">
            <div className="section-head-copy">
              <h2 id="category-title">按场景，挑下一块。</h2>
              <p>
                公开目录覆盖 {CATEGORIES.length} 类高频场景，共{' '}
                {PUBLIC_COMPONENT_IDS.length}
                个公开源码组件；内部辅助项与废弃项不进入公开目录。
              </p>
            </div>
            <Link href="/docs/components/" className="section-link">
              进入完整目录 <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>

          <div className="category-bento">
            {CATEGORIES.map((category, index) => (
              <Link
                key={category.name}
                href="/docs/components/"
                className="bento-tile"
                onPointerMove={handleTilePointerMove}
              >
                <div className="bento-tile-head">
                  <h3>{category.name}</h3>
                  <span className="bento-tile-meta">
                    <span className="bento-count">{category.count} 个</span>
                    <ArrowUpRight aria-hidden="true" />
                  </span>
                </div>
                <p>{category.description}</p>
                <div className="bento-tags">
                  {category.items.map((id) => (
                    <code key={id}>{id}</code>
                  ))}
                  {category.count > category.items.length ? (
                    <span className="bento-more">
                      +{category.count - category.items.length}
                    </span>
                  ) : null}
                </div>
                {index === 0 ? (
                  <div className="bento-widget" aria-hidden="true">
                    <div className="bento-widget-head">
                      <span>Input</span>
                      <span>7 / 24 字</span>
                    </div>
                    <div className="bento-widget-input">
                      <span>Jing UI</span>
                      <i className="bento-caret" />
                    </div>
                    <div className="bento-widget-row">
                      <span>Select</span>
                      <span>Date Picker</span>
                      <span>Tag Input</span>
                      <span>+4</span>
                    </div>
                    <div className="bento-widget-tags">
                      <span data-tone="success">已结算</span>
                      <span data-tone="info">履约中</span>
                      <span data-tone="warning">待支付</span>
                    </div>
                  </div>
                ) : null}
              </Link>
            ))}
          </div>
        </section>

        <PageStack />

        <section className="home-cta" aria-labelledby="cta-title">
          <div className="home-cta-grid" aria-hidden="true" />
          <div className="home-cta-copy">
            <h2 id="cta-title">
              把第一块组件，
              <br />
              装进你的项目。
            </h2>
            <p>
              准备好
              components.json，从一条命令开始。安装后源码归你，后面怎么改都由你的业务决定。
            </p>
            <div className="home-cta-actions">
              <Link href="/docs/installation/" className="cta-btn-primary">
                快速开始 <ArrowRight aria-hidden="true" />
              </Link>
              <Link href="/docs/components/" className="cta-btn-secondary">
                浏览全部组件 <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="home-cta-aside">
            <span className="home-cta-aside-title">更多入口</span>
            <Link href="/docs/blocks/">
              页面组合实践 <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link href="/docs/theming/">
              主题与语义令牌 <ArrowUpRight aria-hidden="true" />
            </Link>
            <a href={llmsHref} target="_blank" rel="noreferrer">
              llms.txt <ArrowUpRight aria-hidden="true" />
            </a>
            <a
              href={`${site.github}/blob/main/registry.json`}
              target="_blank"
              rel="noreferrer"
            >
              registry.json <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </section>

        <footer className="home-footer">
          <div className="home-footer-brand">
            <Brand />
            <span className="home-footer-version">v{LIBRARY_VERSION}</span>
          </div>
          <p>
            面向中文 B 端中后台的 shadcn
            源码组件库。组件源码与演示站使用同一份文件。
          </p>
          <div className="home-footer-links">
            <a href={site.github} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight aria-hidden="true" />
            </a>
            <a
              href={`${site.github}/blob/main/LICENSE`}
              target="_blank"
              rel="noreferrer"
            >
              MIT 许可 <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  )
}
