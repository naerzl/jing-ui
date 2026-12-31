import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import * as React from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'

export type ConfirmDialogLabels = {
  confirm?: string
  cancel?: string
  loading?: string
}

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  labels?: ConfirmDialogLabels
  tone?: 'default' | 'danger'
  icon?: ReactNode
  loading?: boolean
  confirmDisabled?: boolean
  onConfirm?: (() => void) | (() => Promise<unknown>)
  onCancel?: () => void
  className?: string
}

const DEFAULT_LABELS: Required<ConfirmDialogLabels> = {
  confirm: '确认',
  cancel: '取消',
  loading: '处理中',
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  labels,
  tone = 'default',
  icon,
  loading = false,
  confirmDisabled = false,
  onConfirm,
  onCancel,
  className,
}: ConfirmDialogProps) {
  const [pending, setPending] = React.useState(false)
  const isLoading = loading || pending
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }

  function handleOpenChange(next: boolean) {
    if (!next && isLoading) return
    onOpenChange(next)
  }

  function handleConfirm(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    if (isLoading || confirmDisabled) return
    if (!onConfirm) {
      onOpenChange(false)
      return
    }
    const result = onConfirm()
    if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
      setPending(true)
      Promise.resolve(result)
        .then(() => {
          onOpenChange(false)
        })
        .catch(() => {
          // 失败时保持对话框打开，由调用方展示错误反馈。
        })
        .finally(() => {
          setPending(false)
        })
      return
    }
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className={cn('sm:max-w-md', className)}>
        <AlertDialogHeader
          className={cn(
            icon && 'flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4',
          )}
        >
          {icon ? (
            <span
              aria-hidden="true"
              className={cn(
                'grid size-10 shrink-0 place-items-center rounded-full [&_svg]:size-5',
                tone === 'danger'
                  ? 'bg-destructive/10 text-destructive'
                  : 'bg-accent text-accent-foreground',
              )}
            >
              {icon}
            </span>
          ) : null}
          <div className="space-y-1.5">
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {description ? (
              <AlertDialogDescription>{description}</AlertDialogDescription>
            ) : (
              <AlertDialogDescription className="sr-only">
                请确认是否继续操作。
              </AlertDialogDescription>
            )}
          </div>
        </AlertDialogHeader>

        {children ? (
          <div className="text-sm text-foreground">{children}</div>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel
            type="button"
            disabled={isLoading}
            onClick={onCancel}
          >
            {mergedLabels.cancel}
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            disabled={isLoading || confirmDisabled}
            aria-busy={isLoading}
            onClick={handleConfirm}
            className={cn(
              tone === 'danger' &&
                'bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90',
            )}
          >
            {isLoading ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : null}
            {mergedLabels.confirm}
            {isLoading ? (
              <span className="sr-only">{mergedLabels.loading}</span>
            ) : null}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
