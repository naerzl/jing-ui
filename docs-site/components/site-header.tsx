'use client'

import { ArrowUpRight, Github } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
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

  return (
    <header className="docs-desktop-header">
      <div className="docs-header-inner">
        <Link href="/docs/" aria-label="Jing UI 文档首页">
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
            演示站 <ArrowUpRight />
          </a>
        </nav>
        <div className="header-actions">
          <a
            className="header-version"
            href={`${site.github}/releases/tag/v${LIBRARY_VERSION}`}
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
            <Github />
          </a>
        </div>
      </div>
    </header>
  )
}
