import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/docs/page'
import { createRelativeLink } from 'fumadocs-ui/mdx'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ComponentPreview } from '@/components/component-preview'
import { InstallCommand } from '@/components/install-command'
import { getMDXComponents } from '@/components/mdx'
import { site } from '@/lib/site'
import { source } from '@/lib/source'
import {
  COMPONENT_CATALOG,
  isComponentId,
} from '../../../../src/demo/component-catalog'

export default async function Page(props: {
  params: Promise<{ slug?: string[] }>
}) {
  const { slug } = await props.params
  const page = source.getPage(slug)
  if (!page) notFound()

  const MDX = page.data.body
  const isHome = !slug || slug.length === 0
  const componentName =
    slug?.[0] === 'components' && slug.length === 2 && isComponentId(slug[1])
      ? slug[1]
      : null
  const info = componentName ? COMPONENT_CATALOG[componentName] : null
  const toc = componentName
    ? [{ title: '交互预览', url: '#preview', depth: 2 }, ...page.data.toc]
    : page.data.toc

  return (
    <DocsPage
      toc={isHome ? [] : toc}
      full={isHome || page.data.full}
      className={isHome ? 'jing-docs-page jing-docs-home' : 'jing-docs-page'}
    >
      {info && (
        <div className="component-page-meta">
          <span className="component-page-meta-tags">
            <span className="component-page-category">{info.category}</span>
            {info.tier === 'override' && (
              <span className="tier-badge tier-badge-override">
                覆写官方原语
              </span>
            )}
            {info.tier === 'business' && info.category !== '业务块' && (
              <span className="tier-badge tier-badge-business">业务块</span>
            )}
            {info.tier === 'helper' && (
              <span className="tier-badge">内部辅助项</span>
            )}
            {info.deprecated && (
              <span className="tier-badge tier-badge-deprecated">已废弃</span>
            )}
          </span>
          <a
            href={`${site.github}/blob/main/src/registry/${info.tier === 'business' ? 'business' : 'ui'}/${componentName}.tsx`}
            target="_blank"
            rel="noreferrer"
          >
            查看源码 ↗
          </a>
        </div>
      )}
      {!isHome && (
        <div className="docs-page-intro">
          <DocsTitle>{page.data.title}</DocsTitle>
          <DocsDescription>{page.data.description}</DocsDescription>
        </div>
      )}
      {info?.deprecated && (
        <div className="component-notice component-notice-warning">
          <strong>已废弃：</strong>
          {info.deprecated.reason}{' '}
          <Link href={`/docs/components/${info.deprecated.replacement}/`}>
            查看替代组件 {COMPONENT_CATALOG[info.deprecated.replacement].title}{' '}
            →
          </Link>
        </div>
      )}
      {info?.tier === 'override' && (
        <div className="component-notice">
          <strong>覆写官方原语：</strong>安装此分发项会覆盖宿主项目中同名的{' '}
          <code>@ui/{componentName}.tsx</code>
          ，执行前请确认本地是否已有定制改动。
        </div>
      )}
      {componentName && (
        <>
          <InstallCommand item={componentName} showLabel />
          <ComponentPreview name={componentName} demoUrl={site.demo} />
        </>
      )}
      <DocsBody>
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
      {!isHome && (
        <a
          className="edit-doc-link"
          href={`${site.github}/edit/main/docs-site/content/docs/${slug?.length ? (slug.length === 1 && slug[0] === 'components' ? 'components/index' : slug.join('/')) : 'index'}.mdx`}
          target="_blank"
          rel="noreferrer"
        >
          帮助完善这篇文档 ↗
        </a>
      )}
    </DocsPage>
  )
}

export function generateStaticParams() {
  return source.generateParams()
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>
}): Promise<Metadata> {
  const { slug } = await props.params
  const page = source.getPage(slug)
  if (!page) notFound()

  return {
    title: page.data.title,
    description: page.data.description,
  }
}
