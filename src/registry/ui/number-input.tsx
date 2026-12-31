import { Minus, Plus } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/lib/utils'

export type NumberInputLabels = {
  increase?: string
  decrease?: string
}

export interface NumberInputProps {
  value?: number | null
  defaultValue?: number | null
  onChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  precision?: number
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  controls?: boolean
  labels?: NumberInputLabels
  className?: string
  id?: string
  'aria-label'?: string
}

const DEFAULT_LABELS: Required<NumberInputLabels> = {
  increase: '增加',
  decrease: '减少',
}

function normalizePrecision(precision: number | undefined) {
  if (precision === undefined) return undefined
  return Math.min(20, Math.max(0, Math.floor(precision)))
}

function roundValue(value: number, precision: number | undefined) {
  const safePrecision = normalizePrecision(precision)
  if (safePrecision === undefined) return value
  const rounded = Number(value.toFixed(safePrecision))
  return Object.is(rounded, -0) ? 0 : rounded
}

function clampValue(value: number, min?: number, max?: number) {
  let next = value
  if (min !== undefined && next < min) next = min
  if (max !== undefined && next > max) next = max
  return next
}

function normalizeValue(
  value: number,
  min?: number,
  max?: number,
  precision?: number,
) {
  if (!Number.isFinite(value)) return null
  return roundValue(clampValue(value, min, max), precision)
}

function formatValue(value: number | null, precision?: number) {
  if (value === null) return ''
  const safePrecision = normalizePrecision(precision)
  if (safePrecision === undefined) return String(value)
  return value.toFixed(safePrecision)
}

function decimalPlaces(value: number): number {
  if (!Number.isFinite(value)) return 0
  const text = String(value)
  if (text.includes('e-')) {
    const [base, exponent] = text.split('e-')
    return decimalPlaces(Number(base)) + Number(exponent)
  }
  const dotIndex = text.indexOf('.')
  return dotIndex === -1 ? 0 : text.length - dotIndex - 1
}

function parseDraft(raw: string): number | null | undefined {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : undefined
}

export function NumberInput({
  value,
  defaultValue,
  onChange,
  min,
  max,
  step = 1,
  precision,
  placeholder,
  disabled = false,
  readOnly = false,
  controls = true,
  labels,
  className,
  id,
  'aria-label': ariaLabel,
}: NumberInputProps) {
  const [innerValue, setInnerValue] = React.useState<number | null>(
    defaultValue ?? null,
  )
  const [draft, setDraft] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const isControlled = value !== undefined
  const currentValue = isControlled ? (value ?? null) : innerValue
  const displayText = draft ?? formatValue(currentValue, precision)
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1
  const atMin =
    currentValue !== null && min !== undefined && currentValue <= min
  const atMax =
    currentValue !== null && max !== undefined && currentValue >= max

  function updateValue(next: number | null) {
    if (!isControlled) setInnerValue(next)
    if (!Object.is(next, currentValue)) onChange?.(next)
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value
    setDraft(raw)
    const parsed = parseDraft(raw)
    if (parsed === undefined) return
    if (parsed === null) {
      updateValue(null)
      return
    }
    const next = normalizeValue(parsed, min, max, precision)
    if (next !== null) updateValue(next)
  }

  function commit(raw: string) {
    const parsed = parseDraft(raw)
    if (parsed === null) {
      updateValue(null)
    } else if (parsed !== undefined) {
      const next = normalizeValue(parsed, min, max, precision)
      if (next !== null) updateValue(next)
    }
    setDraft(null)
  }

  function stepBy(direction: 1 | -1) {
    if (disabled || readOnly) return
    const base = currentValue ?? 0
    const inferredPrecision =
      normalizePrecision(precision) ??
      Math.max(decimalPlaces(safeStep), decimalPlaces(base))
    const next = normalizeValue(
      base + direction * safeStep,
      min,
      max,
      inferredPrecision,
    )
    setDraft(null)
    if (next !== null) updateValue(next)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      stepBy(1)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      stepBy(-1)
      return
    }
    if (event.key === 'Enter') {
      commit(draft ?? displayText)
    }
  }

  function handleBlur() {
    commit(draft ?? displayText)
  }

  function handleFocus() {
    setDraft(formatValue(currentValue, precision))
  }

  return (
    <div
      className={cn(
        'flex h-10 w-full items-stretch overflow-hidden rounded-lg border border-input bg-card text-sm shadow-xs transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-ring/20',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
    >
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="decimal"
        role="spinbutton"
        value={displayText}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        aria-label={ariaLabel}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={currentValue ?? undefined}
        className="min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed read-only:cursor-default"
      />
      {controls ? (
        <div className="flex shrink-0 items-center border-l border-border">
          <button
            type="button"
            aria-label={mergedLabels.decrease}
            disabled={disabled || readOnly || atMin}
            onClick={() => stepBy(-1)}
            className="grid h-full w-9 place-items-center text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-35"
          >
            <Minus aria-hidden="true" className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label={mergedLabels.increase}
            disabled={disabled || readOnly || atMax}
            onClick={() => stepBy(1)}
            className="grid h-full w-9 place-items-center border-l border-border text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-35"
          >
            <Plus aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
