import { AlertCircle, Check, Copy } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/lib/utils'

export type CopyableTextLabels = {
  copy?: string
  copied?: string
  copyFailed?: string
}

export interface CopyableTextProps {
  children?: React.ReactNode
  /** Actual text copied to clipboard. Defaults to string/number children. */
  copyText?: string
  /** Truncate displayed text with ellipsis. */
  truncate?: boolean
  /** Milliseconds before resetting copied/error indicator. */
  resetDelay?: number
  /** Show inline label text next to the check icon after copying. */
  showCopiedLabel?: boolean
  labels?: CopyableTextLabels
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown) => void
  disabled?: boolean
  className?: string
  buttonClassName?: string
}

type CopyStatus = 'idle' | 'copied' | 'error'

const DEFAULT_LABELS: Required<CopyableTextLabels> = {
  copy: '复制',
  copied: '已复制',
  copyFailed: '复制失败',
}

function resolveCopyText(
  copyText: string | undefined,
  children: React.ReactNode,
) {
  if (copyText !== undefined) return copyText
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children)
  }
  return ''
}

async function writeToClipboard(text: string): Promise<void> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    await navigator.clipboard.writeText(text)
    return
  }

  if (typeof document === 'undefined') {
    throw new Error('Clipboard API is unavailable')
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '-9999px'
  textarea.style.left = '-9999px'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.focus()
  textarea.select()

  try {
    const succeeded =
      typeof document.execCommand === 'function' && document.execCommand('copy')
    if (!succeeded) {
      throw new Error('document.execCommand("copy") returned false')
    }
  } finally {
    document.body.removeChild(textarea)
  }
}

export function CopyableText({
  children,
  copyText,
  truncate = false,
  resetDelay = 2000,
  showCopiedLabel = false,
  labels,
  onCopy,
  onCopyError,
  disabled = false,
  className,
  buttonClassName,
}: CopyableTextProps) {
  const [status, setStatus] = React.useState<CopyStatus>('idle')
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }
  const textToCopy = resolveCopyText(copyText, children)
  const titleText =
    typeof children === 'string' || typeof children === 'number'
      ? String(children)
      : copyText

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  function scheduleReset() {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current)
    }
    timerRef.current = setTimeout(() => {
      setStatus('idle')
      timerRef.current = null
    }, resetDelay)
  }

  async function handleCopy() {
    if (disabled || !textToCopy) return
    try {
      await writeToClipboard(textToCopy)
      setStatus('copied')
      onCopy?.(textToCopy)
    } catch (error) {
      setStatus('error')
      onCopyError?.(error)
    } finally {
      scheduleReset()
    }
  }

  const buttonLabel =
    status === 'copied'
      ? mergedLabels.copied
      : status === 'error'
        ? mergedLabels.copyFailed
        : mergedLabels.copy

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 text-sm text-foreground',
        className,
      )}
    >
      <span
        className={cn(truncate && 'min-w-0 truncate')}
        title={truncate ? titleText : undefined}
      >
        {children ?? copyText}
      </span>
      <button
        type="button"
        disabled={disabled || !textToCopy}
        onClick={handleCopy}
        aria-label={buttonLabel}
        title={buttonLabel}
        className={cn(
          'inline-flex shrink-0 items-center gap-1 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40',
          status === 'copied' && 'text-primary hover:text-primary',
          status === 'error' && 'text-destructive hover:text-destructive',
          buttonClassName,
        )}
      >
        {status === 'copied' ? (
          <Check aria-hidden="true" className="size-3.5" />
        ) : status === 'error' ? (
          <AlertCircle aria-hidden="true" className="size-3.5" />
        ) : (
          <Copy aria-hidden="true" className="size-3.5" />
        )}
        {showCopiedLabel && status === 'copied' ? (
          <span className="text-xs font-medium">{mergedLabels.copied}</span>
        ) : null}
        {showCopiedLabel && status === 'error' ? (
          <span className="text-xs font-medium">{mergedLabels.copyFailed}</span>
        ) : null}
      </button>
      <span aria-live="polite" className="sr-only">
        {status === 'copied'
          ? mergedLabels.copied
          : status === 'error'
            ? mergedLabels.copyFailed
            : ''}
      </span>
    </span>
  )
}
