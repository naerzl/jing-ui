import { X } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/lib/utils'

export type TagInputLabels = {
  remove?: string
  limitReached?: string
}

export interface TagInputProps {
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (value: string[]) => void
  placeholder?: string
  disabled?: boolean
  maxTags?: number
  maxTagLength?: number
  allowDuplicates?: boolean
  addOnBlur?: boolean
  labels?: TagInputLabels
  className?: string
  inputClassName?: string
  id?: string
  'aria-label'?: string
}

const DEFAULT_LABELS: Required<TagInputLabels> = {
  remove: '移除',
  limitReached: '已达标签上限',
}

function splitTags(raw: string) {
  return raw.split(/[,，]/)
}

function normalizeTag(raw: string, maxTagLength?: number) {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (maxTagLength === undefined) return trimmed
  return trimmed.slice(0, Math.max(1, Math.floor(maxTagLength)))
}

export function TagInput({
  value,
  defaultValue,
  onChange,
  placeholder = '输入后按回车添加',
  disabled = false,
  maxTags,
  maxTagLength,
  allowDuplicates = false,
  addOnBlur = true,
  labels,
  className,
  inputClassName,
  id,
  'aria-label': ariaLabel,
}: TagInputProps) {
  const [innerValue, setInnerValue] = React.useState<string[]>(() => [
    ...(defaultValue ?? []),
  ])
  const [draft, setDraft] = React.useState('')
  const inputRef = React.useRef<HTMLInputElement>(null)
  const isControlled = value !== undefined
  const currentValue = isControlled ? [...value] : innerValue
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }
  const reachedLimit =
    maxTags !== undefined && maxTags >= 0 && currentValue.length >= maxTags
  const tagOccurrences = new Map<string, number>()
  const tagEntries = currentValue.map((tag, index) => {
    const occurrence = tagOccurrences.get(tag) ?? 0
    tagOccurrences.set(tag, occurrence + 1)
    return { tag, index, key: `${tag}-${occurrence}` }
  })

  function updateValue(next: string[]) {
    if (!isControlled) setInnerValue(next)
    onChange?.(next)
  }

  function appendTags(raw: string) {
    if (disabled) return 0
    const next = [...currentValue]
    for (const token of splitTags(raw)) {
      const tag = normalizeTag(token, maxTagLength)
      if (!tag) continue
      if (maxTags !== undefined && next.length >= maxTags) break
      if (!allowDuplicates && next.includes(tag)) continue
      next.push(tag)
    }
    if (next.length !== currentValue.length) {
      updateValue(next)
      return next.length - currentValue.length
    }
    return 0
  }

  function commitDraft() {
    if (disabled || reachedLimit) return
    if (!draft.trim()) {
      if (draft) setDraft('')
      return
    }
    appendTags(draft)
    setDraft('')
  }

  function removeTag(index: number) {
    if (disabled) return
    updateValue(currentValue.filter((_, tagIndex) => tagIndex !== index))
    inputRef.current?.focus()
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value
    const parts = splitTags(raw)
    if (parts.length > 1) {
      const remainder = parts.pop() ?? ''
      let added = 0
      if (parts.some((part) => part.trim())) {
        added = appendTags(parts.join(','))
      }
      if (maxTags !== undefined && currentValue.length + added >= maxTags) {
        setDraft('')
        return
      }
      setDraft(remainder)
      return
    }
    setDraft(raw)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter') {
      event.preventDefault()
      commitDraft()
      return
    }
    if (event.key === 'Backspace' && draft === '' && currentValue.length > 0) {
      event.preventDefault()
      updateValue(currentValue.slice(0, -1))
    }
  }

  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (!addOnBlur) return
    const nextTarget = event.relatedTarget as Node | null
    if (nextTarget && event.currentTarget.contains(nextTarget)) return
    commitDraft()
  }

  function handleContainerClick(event: React.MouseEvent<HTMLDivElement>) {
    if (disabled || !inputRef.current) return
    if ((event.target as HTMLElement).closest('button')) return
    inputRef.current.focus()
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: 点击容器空白处聚焦内部输入框。
    // biome-ignore lint/a11y/useKeyWithClickEvents: 键盘用户直接聚焦输入框，无需容器代理键盘事件。
    <div
      className={cn(
        'flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-lg border border-input bg-card px-2 py-1.5 text-sm shadow-xs transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-ring/20',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
      onClick={handleContainerClick}
      onBlur={handleBlur}
    >
      {tagEntries.map(({ tag, index, key }) => (
        <span
          key={key}
          className="inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-foreground"
        >
          <span className="truncate">{tag}</span>
          {!disabled ? (
            <button
              type="button"
              aria-label={`${mergedLabels.remove} ${tag}`}
              onClick={(event) => {
                event.stopPropagation()
                removeTag(index)
              }}
              className="-mr-0.5 grid size-4 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden="true" className="size-3" />
            </button>
          ) : null}
        </span>
      ))}
      <input
        ref={inputRef}
        id={id}
        type="text"
        value={draft}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled || reachedLimit}
        maxLength={
          maxTagLength === undefined
            ? undefined
            : Math.max(1, Math.floor(maxTagLength))
        }
        placeholder={reachedLimit ? mergedLabels.limitReached : placeholder}
        aria-label={ariaLabel}
        className={cn(
          'h-7 min-w-24 flex-1 bg-transparent px-1 text-sm text-foreground outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed',
          inputClassName,
        )}
      />
    </div>
  )
}
