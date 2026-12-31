import { CornerDownLeft, Loader2, Search, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import * as React from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export interface CommandPaletteItem {
  id: string
  label: string
  description?: string
  icon?: ReactNode
  keywords?: readonly string[]
  /** 快捷键提示，仅用于展示 */
  shortcut?: string
  group?: string
  disabled?: boolean
  onSelect: () => void
}

export type CommandPaletteLabels = {
  title?: string
  description?: string
  placeholder?: string
  empty?: string
  loading?: string
  move?: string
  confirm?: string
  dismiss?: string
}

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: readonly CommandPaletteItem[]
  placeholder?: string
  emptyText?: string
  loading?: boolean
  /** 搜索框右侧的快捷键提示，如 ⌘K；仅用于展示 */
  shortcut?: string
  title?: string
  description?: string
  /** 选中命令后是否自动关闭面板，默认 true */
  closeOnSelect?: boolean
  query?: string
  onQueryChange?: (query: string) => void
  labels?: CommandPaletteLabels
  className?: string
}

const DEFAULT_LABELS: Required<CommandPaletteLabels> = {
  title: '命令面板',
  description: '搜索并执行命令，支持方向键选择与回车确认。',
  placeholder: '输入关键词搜索命令…',
  empty: '没有找到匹配的命令',
  loading: '正在搜索命令…',
  move: '选择',
  confirm: '执行',
  dismiss: '关闭',
}

const KBD_CLASS =
  'inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-card px-1.5 font-mono text-[10px] font-medium leading-none text-muted-foreground shadow-xs'

export function CommandPalette({
  open,
  onOpenChange,
  items,
  placeholder,
  emptyText,
  loading = false,
  shortcut,
  title,
  description,
  closeOnSelect = true,
  query,
  onQueryChange,
  labels,
  className,
}: CommandPaletteProps) {
  const instanceId = React.useId().replace(/:/g, '')
  const listId = `${instanceId}-list`
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }
  const [innerQuery, setInnerQuery] = React.useState('')
  const [activeIndex, setActiveIndex] = React.useState(0)
  const isQueryControlled = query !== undefined
  const currentQuery = isQueryControlled ? query : innerQuery

  const filteredItems = React.useMemo(() => {
    const tokens = currentQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
    if (tokens.length === 0) return [...items]
    return items.filter((item) => {
      const haystack = [
        item.label,
        item.description,
        item.group,
        item.id,
        ...(item.keywords ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return tokens.every((token) => haystack.includes(token))
    })
  }, [currentQuery, items])

  const groups = React.useMemo(() => {
    const order: string[] = []
    const buckets = new Map<string, CommandPaletteItem[]>()
    for (const item of filteredItems) {
      const name = item.group ?? ''
      const bucket = buckets.get(name)
      if (bucket) {
        bucket.push(item)
      } else {
        buckets.set(name, [item])
        order.push(name)
      }
    }
    let cursor = 0
    return order.map((name) => {
      const entries = buckets.get(name) ?? []
      const start = cursor
      cursor += entries.length
      return { name, entries, start }
    })
  }, [filteredItems])

  const flatItems = React.useMemo(
    () => groups.flatMap((group) => group.entries),
    [groups],
  )

  const activeFlatIndex = React.useMemo(() => {
    if (flatItems.length === 0) return -1
    const start = Math.min(Math.max(activeIndex, 0), flatItems.length - 1)
    if (!flatItems[start].disabled) return start
    for (let index = start; index < flatItems.length; index += 1) {
      if (!flatItems[index].disabled) return index
    }
    for (let index = start - 1; index >= 0; index -= 1) {
      if (!flatItems[index].disabled) return index
    }
    return -1
  }, [activeIndex, flatItems])

  // biome-ignore lint/correctness/useExhaustiveDependencies: 查询词或面板打开状态变化时重置高亮选项。
  React.useEffect(() => {
    setActiveIndex(0)
  }, [currentQuery, open])

  React.useEffect(() => {
    if (!open) {
      setActiveIndex(0)
      if (!isQueryControlled) setInnerQuery('')
    }
  }, [open, isQueryControlled])

  React.useEffect(() => {
    if (!open || activeFlatIndex < 0) return
    const element = document.getElementById(
      `${instanceId}-option-${activeFlatIndex}`,
    )
    element?.scrollIntoView({ block: 'nearest' })
  }, [activeFlatIndex, open, instanceId])

  function updateQuery(next: string) {
    if (!isQueryControlled) setInnerQuery(next)
    onQueryChange?.(next)
    setActiveIndex(0)
  }

  function selectItem(item: CommandPaletteItem | undefined) {
    if (!item || item.disabled) return
    item.onSelect()
    if (closeOnSelect) onOpenChange(false)
  }

  function moveActive(step: 1 | -1) {
    const enabledIndices = flatItems
      .map((item, index) => (item.disabled ? -1 : index))
      .filter((index) => index >= 0)
    if (enabledIndices.length === 0) return
    const currentPosition = enabledIndices.indexOf(activeFlatIndex)
    const nextPosition =
      (currentPosition + step + enabledIndices.length) % enabledIndices.length
    setActiveIndex(enabledIndices[nextPosition])
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      moveActive(1)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      moveActive(-1)
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      const first = flatItems.findIndex((item) => !item.disabled)
      if (first >= 0) setActiveIndex(first)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      for (let index = flatItems.length - 1; index >= 0; index -= 1) {
        if (!flatItems[index].disabled) {
          setActiveIndex(index)
          break
        }
      }
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      if (activeFlatIndex >= 0) selectItem(flatItems[activeFlatIndex])
    }
  }

  const resolvedTitle = title ?? mergedLabels.title
  const resolvedDescription = description ?? mergedLabels.description

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          'gap-0 overflow-hidden rounded-xl border-border bg-popover p-0 shadow-xl sm:max-w-[560px]',
          className,
        )}
      >
        <DialogTitle className="sr-only">{resolvedTitle}</DialogTitle>
        <DialogDescription className="sr-only">
          {resolvedDescription}
        </DialogDescription>

        <div className="flex items-center gap-2.5 border-b border-border px-3.5">
          {loading ? (
            <Loader2
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground motion-safe:animate-spin"
            />
          ) : (
            <Search
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
          )}
          <input
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              activeFlatIndex >= 0
                ? `${instanceId}-option-${activeFlatIndex}`
                : undefined
            }
            aria-label={resolvedTitle}
            value={currentQuery}
            onChange={(event) => updateQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder ?? mergedLabels.placeholder}
            autoComplete="off"
            spellCheck={false}
            className="h-12 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-hidden placeholder:text-muted-foreground"
          />
          {shortcut ? (
            <kbd className={cn(KBD_CLASS, 'shrink-0')}>{shortcut}</kbd>
          ) : null}
        </div>

        <div
          id={listId}
          role="listbox"
          aria-label={resolvedTitle}
          className="max-h-[min(60vh,340px)] overflow-y-auto p-2"
        >
          {loading && flatItems.length === 0 ? (
            <div
              role="status"
              className="flex flex-col items-center gap-2 px-4 py-10 text-sm text-muted-foreground"
            >
              <Loader2
                aria-hidden="true"
                className="size-5 motion-safe:animate-spin"
              />
              {mergedLabels.loading}
            </div>
          ) : flatItems.length === 0 ? (
            <div
              role="status"
              className="flex flex-col items-center gap-2 px-4 py-10 text-center"
            >
              <span
                aria-hidden="true"
                className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground"
              >
                <SearchX className="size-4" />
              </span>
              <p className="text-sm text-muted-foreground">
                {emptyText ?? mergedLabels.empty}
              </p>
            </div>
          ) : (
            groups.map((group) => (
              <fieldset
                key={group.name || '__default'}
                aria-label={group.name || undefined}
                className="m-0 mb-1 min-w-0 border-0 p-0 last:mb-0"
              >
                {group.name ? (
                  <div className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">
                    {group.name}
                  </div>
                ) : null}
                {group.entries.map((item, itemIndex) => {
                  const flatIndex = group.start + itemIndex
                  const active = flatIndex === activeFlatIndex
                  return (
                    // biome-ignore lint/a11y/useFocusableInteractive: 焦点保留在组合框输入框，通过 aria-activedescendant 指向活动选项。
                    // biome-ignore lint/a11y/useKeyWithClickEvents: 方向键与回车选择由组合框输入框统一处理。
                    <div
                      key={item.id}
                      id={`${instanceId}-option-${flatIndex}`}
                      role="option"
                      aria-selected={active}
                      aria-disabled={item.disabled || undefined}
                      onMouseMove={() => {
                        if (!item.disabled && flatIndex !== activeFlatIndex) {
                          setActiveIndex(flatIndex)
                        }
                      }}
                      onClick={() => selectItem(item)}
                      className={cn(
                        'flex cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors',
                        active
                          ? 'bg-accent text-accent-foreground'
                          : 'text-foreground',
                        item.disabled && 'cursor-not-allowed opacity-45',
                      )}
                    >
                      {item.icon ? (
                        <span
                          aria-hidden="true"
                          className={cn(
                            'grid size-7 shrink-0 place-items-center rounded-md border border-border bg-card [&_svg]:size-3.5',
                            active
                              ? 'border-primary/30 text-primary'
                              : 'text-muted-foreground',
                          )}
                        >
                          {item.icon}
                        </span>
                      ) : null}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">
                          {item.label}
                        </span>
                        {item.description ? (
                          <span
                            className={cn(
                              'mt-0.5 block truncate text-xs',
                              active
                                ? 'text-accent-foreground/75'
                                : 'text-muted-foreground',
                            )}
                          >
                            {item.description}
                          </span>
                        ) : null}
                      </span>
                      {item.shortcut ? (
                        <kbd className={cn(KBD_CLASS, 'shrink-0')}>
                          {item.shortcut}
                        </kbd>
                      ) : null}
                    </div>
                  )
                })}
              </fieldset>
            ))
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border bg-muted/30 px-3.5 py-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className={KBD_CLASS}>↑</kbd>
              <kbd className={KBD_CLASS}>↓</kbd>
              {mergedLabels.move}
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className={KBD_CLASS}>
                <CornerDownLeft aria-hidden="true" className="size-3" />
              </kbd>
              {mergedLabels.confirm}
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className={KBD_CLASS}>Esc</kbd>
            {mergedLabels.dismiss}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
