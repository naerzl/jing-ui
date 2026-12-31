import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import './metric-card.css'

export type MetricTrendDirection = 'up' | 'down' | 'flat'
export type MetricTrendTone = 'positive' | 'negative' | 'neutral'

export interface MetricTrend {
  value: ReactNode
  direction?: MetricTrendDirection
  label?: ReactNode
  tone?: MetricTrendTone
}

export type MetricCardLabels = {
  loading?: string
}

export interface MetricCardProps {
  title: ReactNode
  value?: ReactNode
  prefix?: ReactNode
  suffix?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  trend?: MetricTrend
  footer?: ReactNode
  loading?: boolean
  labels?: MetricCardLabels
  className?: string
}

const DEFAULT_LABELS: Required<MetricCardLabels> = {
  loading: '正在加载指标',
}

function resolveTrendTone(
  direction: MetricTrendDirection,
  tone: MetricTrendTone | undefined,
) {
  if (tone) return tone
  if (direction === 'up') return 'positive'
  if (direction === 'down') return 'negative'
  return 'neutral'
}

function TrendIcon({ direction }: { direction: MetricTrendDirection }) {
  if (direction === 'up') {
    return <TrendingUp aria-hidden="true" className="size-3.5" />
  }
  if (direction === 'down') {
    return <TrendingDown aria-hidden="true" className="size-3.5" />
  }
  return <Minus aria-hidden="true" className="size-3.5" />
}

export function MetricCard({
  title,
  value,
  prefix,
  suffix,
  description,
  icon,
  trend,
  footer,
  loading = false,
  labels,
  className,
}: MetricCardProps) {
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        className={cn(
          'rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5',
          className,
        )}
      >
        <span className="sr-only">{mergedLabels.loading}</span>
        <div className="text-sm font-medium text-muted-foreground">{title}</div>
        <div className="mt-3 h-8 w-32 max-w-full animate-pulse rounded-md bg-muted" />
        <div className="mt-3 h-4 w-24 max-w-full animate-pulse rounded-md bg-muted" />
      </div>
    )
  }

  const direction = trend?.direction ?? 'flat'
  const trendTone = trend ? resolveTrendTone(direction, trend.tone) : undefined

  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-card p-4 text-foreground shadow-xs sm:p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-medium text-muted-foreground">
            {title}
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
            {prefix ? (
              <span className="text-base font-medium text-muted-foreground">
                {prefix}
              </span>
            ) : null}
            <span className="break-words text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
              {value ?? '—'}
            </span>
            {suffix ? (
              <span className="text-base font-medium text-muted-foreground">
                {suffix}
              </span>
            ) : null}
          </div>
        </div>
        {icon ? (
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-4"
          >
            {icon}
          </span>
        ) : null}
      </div>

      {trend ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span
            className="jing-metric-trend inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium tabular-nums"
            data-tone={trendTone}
          >
            <TrendIcon direction={direction} />
            <span>{trend.value}</span>
          </span>
          {trend.label ? (
            <span className="text-muted-foreground">{trend.label}</span>
          ) : null}
        </div>
      ) : null}

      {description ? (
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {description}
        </p>
      ) : null}

      {footer ? (
        <div className="mt-4 border-t border-border pt-3 text-xs leading-5 text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </div>
  )
}
