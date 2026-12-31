'use client'

import { Check, Copy, Pin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { LIBRARY_VERSION } from '../../src/demo/component-catalog'

const PACKAGE_MANAGERS = {
  pnpm: 'pnpm dlx shadcn@latest add',
  npm: 'npx shadcn@latest add',
  yarn: 'yarn dlx shadcn@latest add',
  bun: 'bunx --bun shadcn@latest add',
} as const

type PackageManager = keyof typeof PACKAGE_MANAGERS

export function InstallCommand({
  item,
  defaultPinned = true,
  showLabel = false,
}: {
  item: string
  defaultPinned?: boolean
  showLabel?: boolean
}) {
  const [pm, setPm] = useState<PackageManager>('pnpm')
  const [pinned, setPinned] = useState(defaultPinned)
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')

  const target = pinned
    ? `naerzl/jing-ui/${item}#v${LIBRARY_VERSION}`
    : `naerzl/jing-ui/${item}`
  const command = `${PACKAGE_MANAGERS[pm]} ${target}`

  useEffect(() => {
    if (status === 'idle') return
    const timer = window.setTimeout(() => setStatus('idle'), 1800)
    return () => window.clearTimeout(timer)
  }, [status])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(command)
      setStatus('copied')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="install-command not-prose">
      <div className="install-command-bar">
        <div
          className="install-command-tabs"
          role="tablist"
          aria-label="包管理器"
        >
          {showLabel ? (
            <span className="install-command-label">安装</span>
          ) : null}
          {(Object.keys(PACKAGE_MANAGERS) as PackageManager[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={pm === key}
              data-active={pm === key}
              onClick={() => setPm(key)}
            >
              {key}
            </button>
          ))}
        </div>
        <div className="install-command-actions">
          <button
            type="button"
            className="install-pin-toggle"
            data-active={pinned}
            aria-pressed={pinned}
            onClick={() => setPinned((prev) => !prev)}
            title={
              pinned
                ? '取消版本锁定，跟随默认分支'
                : `锁定至 v${LIBRARY_VERSION}`
            }
          >
            <Pin aria-hidden="true" />
            <span>{pinned ? `v${LIBRARY_VERSION}` : 'latest'}</span>
          </button>
          <button
            type="button"
            className="install-copy-btn"
            data-status={status}
            onClick={handleCopy}
            aria-label={status === 'copied' ? '已复制安装命令' : '复制安装命令'}
          >
            {status === 'copied' ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )}
            <span aria-live="polite">
              {status === 'copied'
                ? '已复制'
                : status === 'error'
                  ? '失败'
                  : '复制'}
            </span>
          </button>
        </div>
      </div>
      <pre className="install-command-code">
        <span className="install-command-prompt" aria-hidden="true">
          $
        </span>
        <code>{command}</code>
      </pre>
    </div>
  )
}
