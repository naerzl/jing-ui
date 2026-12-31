import * as PopoverPrimitive from '@radix-ui/react-popover'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import './bubble-popover.css'

export type BubblePopoverTone =
  | 'default'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'

export type BubblePopoverLabels = {
  content?: string
  close?: string
}

export interface BubblePopoverProps {
  /** 触发气泡的控件；需支持 ref 与点击事件，如官方 Button 或原生 button */
  trigger: ReactNode
  title?: ReactNode
  description?: ReactNode
  children?: ReactNode
  icon?: ReactNode
  tone?: BubblePopoverTone
  actions?: ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  showArrow?: boolean
  showClose?: boolean
  labels?: BubblePopoverLabels
  className?: string
}

const DEFAULT_LABELS: Required<BubblePopoverLabels> = {
  content: '气泡提示',
  close: '关闭气泡',
}

export function BubblePopover({
  trigger,
  title,
  description,
  children,
  icon,
  tone = 'default',
  actions,
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  open,
  defaultOpen,
  onOpenChange,
  showArrow = true,
  showClose = false,
  labels,
  className,
}: BubblePopoverProps) {
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }
  const accessibleName =
    typeof title === 'string' && title ? title : mergedLabels.content

  return (
    <Popover open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        aria-label={accessibleName}
        className={cn(
          'relative w-72 rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-lg',
          className,
        )}
      >
        {showClose ? (
          <PopoverPrimitive.Close
            type="button"
            aria-label={mergedLabels.close}
            className="absolute right-2 top-2 grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-3.5" />
          </PopoverPrimitive.Close>
        ) : null}

        <div className="flex items-start gap-3">
          {icon ? (
            <span
              aria-hidden="true"
              className="jing-bubble-icon grid size-8 shrink-0 place-items-center rounded-full [&_svg]:size-4"
              data-tone={tone}
            >
              {icon}
            </span>
          ) : null}
          <div className={cn('min-w-0 flex-1 space-y-1', showClose && 'pr-4')}>
            {title ? (
              <div className="text-sm font-semibold leading-5 text-foreground">
                {title}
              </div>
            ) : null}
            {description ? (
              <div className="text-sm leading-6 text-muted-foreground">
                {description}
              </div>
            ) : null}
            {children ? (
              <div className="text-sm leading-6 text-foreground">
                {children}
              </div>
            ) : null}
          </div>
        </div>

        {actions ? (
          <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
            {actions}
          </div>
        ) : null}

        {showArrow ? (
          <PopoverPrimitive.Arrow
            className="fill-popover"
            width={12}
            height={6}
          />
        ) : null}
      </PopoverContent>
    </Popover>
  )
}

/** 关闭当前气泡的组合控件，可与 `asChild` 配合包裹 Button。 */
export const BubblePopoverClose = PopoverPrimitive.Close
