'use client'

import { ArrowUpRight, Monitor, RotateCcw } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAccent } from './theme-controls'

export function WorkbenchPreview({ demoUrl }: { demoUrl: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(600)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [revision, setRevision] = useState(0)
  const [width, setWidth] = useState<'responsive' | 'tablet' | 'mobile'>(
    'responsive',
  )
  const { resolvedTheme } = useTheme()
  const { accent } = useAccent()

  const source = useMemo(() => {
    const url = new URL(demoUrl, 'https://jing-ui.local')
    url.searchParams.set('preview', 'workbench')
    url.searchParams.set('mode', 'light')
    return {
      href: demoUrl.startsWith('/') ? `${url.pathname}${url.search}` : url.href,
      origin:
        typeof window === 'undefined'
          ? ''
          : new URL(demoUrl, window.location.href).origin,
    }
  }, [demoUrl])

  const sendTheme = useCallback(() => {
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: 'jing-ui:theme',
        mode: resolvedTheme === 'dark' ? 'dark' : 'light',
        accent,
      },
      source.origin,
    )
  }, [resolvedTheme, accent, source])

  useEffect(() => {
    function receive(event: MessageEvent<unknown>) {
      if (
        event.origin !== source.origin ||
        event.source !== iframeRef.current?.contentWindow
      )
        return
      const message = event.data
      if (
        typeof message !== 'object' ||
        message === null ||
        !('name' in message) ||
        message.name !== 'workbench' ||
        !('type' in message)
      )
        return
      if (message.type === 'jing-ui:ready') {
        setReady(true)
        setFailed(false)
      }
      if (
        message.type === 'jing-ui:resize' &&
        'height' in message &&
        typeof message.height === 'number' &&
        Number.isFinite(message.height)
      )
        setHeight(Math.min(1200, Math.max(420, message.height)))
    }
    window.addEventListener('message', receive)
    sendTheme()
    return () => window.removeEventListener('message', receive)
  }, [source, sendTheme])

  useEffect(() => {
    if (ready) sendTheme()
  }, [sendTheme, ready])

  // biome-ignore lint/correctness/useExhaustiveDependencies: 每次重置都重新计时。
  useEffect(() => {
    if (ready) return
    const timeout = window.setTimeout(() => setFailed(true), 15000)
    return () => window.clearTimeout(timeout)
  }, [ready, revision])

  function reset() {
    setReady(false)
    setFailed(false)
    setHeight(600)
    setRevision((value) => value + 1)
  }

  return (
    <section
      className="component-preview workbench-preview not-prose"
      aria-label="订单工作台可交互预览"
    >
      <div className="preview-toolbar">
        <div className="workbench-chrome">
          <span className="workbench-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <code>workbench/orders.tsx</code>
          <span className="workbench-live" data-ready={ready}>
            <span className="preview-status-dot" data-ready={ready} />
            {ready ? '实时' : failed ? '离线' : '连接中'}
          </span>
        </div>
        <div className="preview-tools">
          <label className="preview-width">
            <Monitor aria-hidden="true" />
            <span className="sr-only">预览宽度</span>
            <select
              aria-label="预览宽度"
              value={width}
              onChange={(event) =>
                setWidth(
                  event.target.value as 'responsive' | 'tablet' | 'mobile',
                )
              }
            >
              <option value="responsive">自适应</option>
              <option value="tablet">平板 · 768px</option>
              <option value="mobile">手机 · 390px</option>
            </select>
          </label>
          <button
            type="button"
            className="preview-reset"
            aria-label="重置工作台预览"
            title="重置工作台预览"
            onClick={reset}
          >
            <RotateCcw />
          </button>
        </div>
      </div>
      <div className="preview-stage" data-width={width}>
        <div
          className="preview-frame-wrap"
          style={{
            width: width === 'mobile' ? 390 : width === 'tablet' ? 768 : '100%',
          }}
        >
          {!ready && !failed && (
            <div className="preview-loading" role="status">
              <span className="preview-skeleton" />
              <span>正在加载订单工作台…</span>
            </div>
          )}
          {failed && (
            <div className="preview-failed" role="status">
              <p>工作台预览暂时未能加载。</p>
              <button type="button" onClick={reset}>
                重新加载
              </button>
              <a href={source.href} target="_blank" rel="noreferrer">
                在新窗口打开
              </a>
            </div>
          )}
          <iframe
            key={revision}
            ref={iframeRef}
            src={source.href}
            title="订单工作台可交互预览"
            className="preview-frame"
            style={{ height, opacity: ready ? 1 : 0 }}
            onLoad={sendTheme}
            allow="clipboard-write"
          />
        </div>
      </div>
      <div className="preview-footer">
        <span>
          <span className="preview-status-dot" data-ready={ready} />
          {ready
            ? '实时运行 React 18 / Tailwind 4 分发源码'
            : failed
              ? '预览未加载'
              : '正在连接预览'}
        </span>
        <a href={source.href} target="_blank" rel="noreferrer">
          全屏打开工作台 <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}
