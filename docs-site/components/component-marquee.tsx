'use client'

import { Pause, Play } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { PUBLIC_COMPONENT_IDS } from '../../src/demo/component-catalog'

export function ComponentMarquee() {
  const [paused, setPaused] = useState(false)

  return (
    <section
      className="docs-marquee"
      aria-label="公开组件索引"
      data-paused={paused ? 'true' : 'false'}
    >
      <div className="docs-marquee-viewport">
        <div className="docs-marquee-track">
          {[0, 1].map((groupIndex) => {
            const duplicate = groupIndex === 1
            return (
              <ul
                className="docs-marquee-group"
                key={groupIndex}
                aria-hidden={duplicate ? 'true' : undefined}
              >
                {PUBLIC_COMPONENT_IDS.map((id) => (
                  <li key={id}>
                    <Link
                      href={`/docs/components/${id}/`}
                      tabIndex={duplicate ? -1 : undefined}
                    >
                      {id}
                    </Link>
                  </li>
                ))}
              </ul>
            )
          })}
        </div>
      </div>
      <button
        type="button"
        className="docs-marquee-toggle"
        onClick={() => setPaused((value) => !value)}
        aria-label={paused ? '继续组件索引滚动' : '暂停组件索引滚动'}
      >
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        <span>{paused ? '继续' : '暂停'}</span>
      </button>
    </section>
  )
}
