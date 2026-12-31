'use client'

import { useSearchContext } from 'fumadocs-ui/contexts/search'
import { ArrowUpRight, Github, Search } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { site } from '@/lib/site'
import { LIBRARY_VERSION } from '../../src/demo/component-catalog'
import { Brand } from './brand'
import { ThemeControls } from './theme-controls'

const NAV_ITEMS = [
  { href: '/docs/', label: '开始使用', match: 'exact' as const },
  { href: '/docs/installation/', label: '快速开始', match: 'prefix' as const },
  { href: '/docs/components/', label: '组件', match: 'prefix' as const },
  { href: '/docs/blocks/', label: '页面组合', match: 'prefix' as const },
]

function isActive(pathname: string, href: string, match: 'exact' | 'prefix') {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`
  const target = href.endsWith('/') ? href : `${href}/`
  if (match === 'exact') {
    return normalized === target || normalized.endsWith(`/jing-ui${target}`)
  }
  return normalized.includes(target)
}

export function SiteHeader() {
  const pathname = usePathname() ?? '/docs/'
  const { setOpenSearch } = useSearchContext()
  const progressRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0

    function update() {
      frame = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const progress =
        max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      const bar = progressRef.current
      if (!bar) return
      bar.style.transform = `scaleX(${progress})`
      bar.parentElement?.setAttribute(
        'data-visible',
        progress > 0.01 ? 'true' : 'false',
      )
    }

    function schedule() {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <header className="docs-desktop-header">
      <div className="docs-header-inner">
        <Link
          href="/docs/"
          className="header-brand"
          aria-label="Jing UI 文档首页"
        >
          <Brand />
        </Link>
        <nav aria-label="主导航">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                isActive(pathname, item.href, item.match)
                  ? 'header-active'
                  : undefined
              }
            >
              {item.label}
            </Link>
          ))}
          <a href={site.demo}>
            演示站 <ArrowUpRight aria-hidden="true" />
          </a>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="header-search"
            onClick={() => setOpenSearch(true)}
            aria-label="搜索文档"
          >
            <Search aria-hidden="true" />
            <span className="header-search-label">搜索文档</span>
            <kbd>⌘K</kbd>
          </button>
          <a
            className="header-version"
            href={`${site.github}/releases/tag/v${LIBRARY_VERSION}`}
            aria-label={`当前版本 v${LIBRARY_VERSION}`}
          >
            v{LIBRARY_VERSION}
          </a>
          <ThemeControls />
          <a
            className="header-github"
            href={site.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub 仓库"
          >
            <Github aria-hidden="true" />
          </a>
        </div>
        <span
          className="header-progress"
          data-visible="false"
          aria-hidden="true"
          key={pathname}
        >
          <span ref={progressRef} />
        </span>
      </div>
    </header>
  )
}
