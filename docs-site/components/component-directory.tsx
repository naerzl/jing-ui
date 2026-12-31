'use client'

import { ArrowUpRight, Search } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import {
  COMPONENT_CATALOG,
  PUBLIC_COMPONENT_IDS,
} from '../../src/demo/component-catalog'

export function ComponentDirectory() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部分类')
  const categories = [
    '全部分类',
    ...Array.from(
      new Set(PUBLIC_COMPONENT_IDS.map((id) => COMPONENT_CATALOG[id].category)),
    ),
  ]

  const filtered = PUBLIC_COMPONENT_IDS.filter((id) => {
    const info = COMPONENT_CATALOG[id]
    const needle = query.trim().toLowerCase()
    return (
      (category === '全部分类' || info.category === category) &&
      (!needle ||
        `${id} ${info.title} ${info.description}`
          .toLowerCase()
          .includes(needle))
    )
  })

  return (
    <div className="component-directory not-prose">
      <div className="directory-controls">
        <label className="directory-search">
          <Search />
          <span className="sr-only">搜索组件</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索组件名称、用途或 slug…"
          />
        </label>
        <fieldset className="directory-pills">
          <legend className="sr-only">按分类筛选</legend>
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              data-active={category === name}
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
            >
              {name}
            </button>
          ))}
        </fieldset>
      </div>
      <p className="directory-count" aria-live="polite">
        共 {filtered.length} 个公开组件
      </p>
      <div className="directory-grid">
        {filtered.map((id) => {
          const info = COMPONENT_CATALOG[id]
          return (
            <Link
              href={`/docs/components/${id}/`}
              key={id}
              className="directory-item"
            >
              <div>
                <span className="directory-item-meta">
                  <span>{info.category}</span>
                  {info.tier === 'override' ? (
                    <span className="tier-badge tier-badge-override">
                      覆写官方原语
                    </span>
                  ) : null}
                  {info.tier === 'business' && info.category !== '业务块' ? (
                    <span className="tier-badge tier-badge-business">
                      业务块
                    </span>
                  ) : null}
                </span>
                <ArrowUpRight />
              </div>
              <h2>{info.title}</h2>
              <p>{info.description}</p>
              <code className="directory-item-slug">{id}</code>
            </Link>
          )
        })}
      </div>
      {filtered.length === 0 && (
        <div className="directory-empty">
          <p>没有找到匹配的组件。</p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCategory('全部分类')
            }}
          >
            清除筛选
          </button>
        </div>
      )}
    </div>
  )
}
