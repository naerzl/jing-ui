import {
  ChevronDown,
  ChevronUp,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react'
import * as React from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type FilterBarLabels = {
  submit?: string
  reset?: string
  expand?: string
  collapse?: string
  region?: string
}

export interface FilterBarItemProps {
  label?: React.ReactNode
  htmlFor?: string
  colSpan?: 1 | 2
  children: React.ReactNode
  className?: string
}

export interface FilterBarProps {
  children: React.ReactNode
  onSubmit?: () => void
  onReset?: () => void
  columns?: 1 | 2 | 3 | 4
  /** Maximum number of visible filter items while collapsed. */
  visibleCount?: number
  defaultCollapsed?: boolean
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  loading?: boolean
  showReset?: boolean
  extraActions?: React.ReactNode
  labels?: FilterBarLabels
  className?: string
}

const DEFAULT_LABELS: Required<FilterBarLabels> = {
  submit: '查询',
  reset: '重置',
  expand: '展开',
  collapse: '收起',
  region: '筛选条件',
}

const GRID_COLUMNS_CLASS: Record<
  NonNullable<FilterBarProps['columns']>,
  string
> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

export function FilterBarItem({
  label,
  htmlFor,
  colSpan = 1,
  children,
  className,
}: FilterBarItemProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-1.5',
        colSpan === 2 && 'sm:col-span-2',
        className,
      )}
    >
      {label ? (
        <label
          htmlFor={htmlFor}
          className="text-xs font-medium text-muted-foreground"
        >
          {label}
        </label>
      ) : null}
      <div className="min-w-0">{children}</div>
    </div>
  )
}

function flattenChildren(node: React.ReactNode): React.ReactNode[] {
  const result: React.ReactNode[] = []
  React.Children.forEach(node, (child) => {
    if (child === null || child === undefined || typeof child === 'boolean') {
      return
    }
    if (React.isValidElement(child) && child.type === React.Fragment) {
      const fragmentProps = child.props as { children?: React.ReactNode }
      result.push(...flattenChildren(fragmentProps.children))
      return
    }
    result.push(child)
  })
  return result
}

export function FilterBar({
  children,
  onSubmit,
  onReset,
  columns = 3,
  visibleCount,
  defaultCollapsed = true,
  collapsed,
  onCollapsedChange,
  loading = false,
  showReset,
  extraActions,
  labels,
  className,
}: FilterBarProps) {
  const [innerCollapsed, setInnerCollapsed] = React.useState(defaultCollapsed)
  const isControlled = collapsed !== undefined
  const isCollapsed = isControlled ? collapsed : innerCollapsed
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }

  const items = flattenChildren(children)
  const canCollapse =
    visibleCount !== undefined &&
    visibleCount >= 0 &&
    items.length > visibleCount
  const renderedItems =
    canCollapse && isCollapsed ? items.slice(0, visibleCount) : items
  const shouldShowReset = showReset ?? Boolean(onReset)

  function toggleCollapsed() {
    const next = !isCollapsed
    if (!isControlled) {
      setInnerCollapsed(next)
    }
    onCollapsedChange?.(next)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return
    onSubmit?.()
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: React 18 warns on <search>; keep role="search" on <form>.
    <form
      role="search"
      aria-label={mergedLabels.region}
      onSubmit={handleSubmit}
      className={cn(
        'w-full rounded-xl border border-border bg-card p-4',
        className,
      )}
    >
      <div className={cn('grid items-end gap-4', GRID_COLUMNS_CLASS[columns])}>
        {renderedItems}
        <div className="flex flex-wrap items-center justify-end gap-2 sm:col-span-full lg:col-auto lg:justify-self-end">
          {extraActions}
          {shouldShowReset ? (
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={onReset}
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              {mergedLabels.reset}
            </Button>
          ) : null}
          <Button type="submit" disabled={loading}>
            {loading ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Search aria-hidden="true" className="size-4" />
            )}
            {mergedLabels.submit}
          </Button>
          {canCollapse ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={!isCollapsed}
              onClick={toggleCollapsed}
              className="text-muted-foreground hover:text-foreground"
            >
              {isCollapsed ? mergedLabels.expand : mergedLabels.collapse}
              {isCollapsed ? (
                <ChevronDown aria-hidden="true" className="size-4" />
              ) : (
                <ChevronUp aria-hidden="true" className="size-4" />
              )}
            </Button>
          ) : null}
        </div>
      </div>
    </form>
  )
}
