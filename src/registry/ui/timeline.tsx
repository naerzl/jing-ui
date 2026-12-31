import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import './timeline.css'

export type TimelineTone =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'

export interface TimelineItem {
  key?: string
  title: ReactNode
  description?: ReactNode
  time?: ReactNode
  icon?: ReactNode
  tone?: TimelineTone
}

export interface TimelineProps {
  items: readonly TimelineItem[]
  className?: string
  'aria-label'?: string
}

export function Timeline({
  items,
  className,
  'aria-label': ariaLabel = '时间线',
}: TimelineProps) {
  if (items.length === 0) return null

  return (
    <ol aria-label={ariaLabel} className={cn('flex flex-col', className)}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        return (
          <li key={item.key ?? index} className="flex gap-3">
            <div className="flex flex-col items-center self-stretch">
              <span
                className="jing-timeline-marker grid size-5 shrink-0 place-items-center rounded-full [&_svg]:size-3"
                data-tone={item.tone ?? 'default'}
              >
                {item.icon ?? (
                  <span className="size-1.5 rounded-full bg-current" />
                )}
              </span>
              {isLast ? null : (
                <span
                  aria-hidden="true"
                  className="my-1 w-px flex-1 bg-border"
                />
              )}
            </div>
            <div className={cn('min-w-0 flex-1 pt-0.5', !isLast && 'pb-6')}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <div className="text-sm font-medium leading-5 text-foreground">
                  {item.title}
                </div>
                {item.time ? (
                  <div className="shrink-0 text-xs tabular-nums text-muted-foreground">
                    {item.time}
                  </div>
                ) : null}
              </div>
              {item.description ? (
                <div className="mt-1 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </div>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
