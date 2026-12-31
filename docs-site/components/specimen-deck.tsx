'use client'

import { Check, Copy, Minus, Plus } from 'lucide-react'
import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react'

const ORDER_ID = 'ORD-20261229-9841'
const MAX_NAME_LENGTH = 24

type CopyState = 'idle' | 'copied' | 'error'

export function SpecimenDeck() {
  const [name, setName] = useState('Jing UI')
  const [threshold, setThreshold] = useState(12)
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current)
    }
  }, [])

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    event.currentTarget.style.setProperty('--mx', x.toFixed(3))
    event.currentTarget.style.setProperty('--my', y.toFixed(3))
  }

  function handlePointerLeave(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.style.setProperty('--mx', '0')
    event.currentTarget.style.setProperty('--my', '0')
  }

  async function copyOrderId() {
    if (resetTimer.current) clearTimeout(resetTimer.current)
    try {
      await navigator.clipboard.writeText(ORDER_ID)
      setCopyState('copied')
    } catch {
      setCopyState('error')
    }
    resetTimer.current = setTimeout(() => setCopyState('idle'), 1800)
  }

  return (
    <section
      className="specimen-deck"
      aria-label="组件实时样张"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="specimen-sheet" aria-hidden="true" />

      <div className="specimen-layer specimen-layer-money" data-specimen-layer>
        <div className="specimen-layer-inner">
          <div className="specimen-mini-card">
            <span className="specimen-label">订单金额</span>
            <strong className="specimen-money">¥26,800.00</strong>
            <span className="specimen-meta">MoneyText · 分转元</span>
          </div>
        </div>
      </div>

      <div className="specimen-layer specimen-layer-main" data-specimen-layer>
        <div className="specimen-layer-inner">
          <div className="specimen-window">
            <div className="specimen-window-bar">
              <span className="specimen-window-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <code>registry/ui/input.tsx</code>
              <span className="specimen-live">
                <span className="specimen-live-dot" aria-hidden="true" />
                实时
              </span>
            </div>
            <div className="specimen-window-body">
              <div className="specimen-caption">
                <span>受控输入</span>
                <span className="specimen-caption-meta">
                  showCount · maxLength=24 · unit
                </span>
              </div>
              <label className="specimen-field">
                <span className="specimen-label">组件名称</span>
                <span className="specimen-input-shell">
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={MAX_NAME_LENGTH}
                    placeholder="输入组件名称"
                    aria-label="组件名称"
                  />
                  <span className="specimen-count" aria-live="polite">
                    {name.length}/{MAX_NAME_LENGTH}
                  </span>
                  <span className="specimen-unit">字</span>
                </span>
              </label>

              <div className="specimen-row">
                <div className="specimen-field">
                  <span className="specimen-label">数量阈值</span>
                  <div className="specimen-stepper">
                    <button
                      type="button"
                      aria-label="减少阈值"
                      disabled={threshold <= 0}
                      onClick={() =>
                        setThreshold((value) => Math.max(0, value - 5))
                      }
                    >
                      <Minus aria-hidden="true" />
                    </button>
                    <output aria-live="polite">{threshold}</output>
                    <button
                      type="button"
                      aria-label="增加阈值"
                      disabled={threshold >= 100}
                      onClick={() =>
                        setThreshold((value) => Math.min(100, value + 5))
                      }
                    >
                      <Plus aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="specimen-field">
                  <span className="specimen-label">状态文案</span>
                  <div className="specimen-tags">
                    <span data-tone="success">已结算</span>
                    <span data-tone="info">履约中</span>
                    <span data-tone="warning">待支付</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="specimen-layer specimen-layer-copy" data-specimen-layer>
        <div className="specimen-layer-inner">
          <button
            type="button"
            className="specimen-copy"
            onClick={copyOrderId}
            aria-label={`复制示例订单编号 ${ORDER_ID}`}
          >
            <span className="specimen-copy-icon" aria-hidden="true">
              {copyState === 'copied' ? <Check /> : <Copy />}
            </span>
            <span className="specimen-copy-text">
              <span className="specimen-copy-label">订单编号</span>
              <code>{ORDER_ID}</code>
            </span>
            <span className="specimen-copy-status" aria-live="polite">
              {copyState === 'copied'
                ? '已复制'
                : copyState === 'error'
                  ? '复制失败'
                  : '点击复制'}
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}
