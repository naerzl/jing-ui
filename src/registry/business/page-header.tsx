import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type PageHeaderLabels = {
  back?: string
}

export interface PageHeaderProps {
  title: ReactNode
  description?: ReactNode
  badge?: ReactNode
  breadcrumb?: ReactNode
  onBack?: () => void
  /** Custom back node. Overrides the default back button when provided. */
  back?: ReactNode
  actions?: ReactNode
  footer?: ReactNode
  bordered?: boolean
  headingAs?: 'h1' | 'h2' | 'h3'
  labels?: PageHeaderLabels
  className?: string
}

export function PageHeader({
  title,
  description,
  badge,
  breadcrumb,
  onBack,
  back,
  actions,
  footer,
  bordered = true,
  headingAs = 'h1',
  labels,
  className,
}: PageHeaderProps) {
  const HeadingTag = headingAs
  const backLabel = labels?.back ?? '返回'

  const backControl =
    back ??
    (onBack ? (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={backLabel}
        onClick={onBack}
        className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
      </Button>
    ) : null)

  return (
    <header
      className={cn(
        'w-full bg-background',
        bordered && 'border-b border-border',
        className,
      )}
    >
      <div className="flex flex-col gap-3 py-4">
        {breadcrumb ? (
          <div className="text-xs text-muted-foreground">{breadcrumb}</div>
        ) : null}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-2.5">
            {backControl}
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <HeadingTag className="truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {title}
                </HeadingTag>
                {badge ? <span className="shrink-0">{badge}</span> : null}
              </div>
              {description ? (
                <div className="text-sm leading-6 text-muted-foreground">
                  {description}
                </div>
              ) : null}
            </div>
          </div>
          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
              {actions}
            </div>
          ) : null}
        </div>
        {footer ? <div className="pt-1">{footer}</div> : null}
      </div>
    </header>
  )
}
