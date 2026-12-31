import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  Loader2,
  RefreshCw,
  Sparkles,
  Square,
  X,
} from 'lucide-react'
import type { ReactNode } from 'react'
import * as React from 'react'

import { cn } from '@/lib/utils'

export type AIChatRole = 'user' | 'assistant' | 'system'

export type AIChatMessageStatus = 'done' | 'pending' | 'streaming' | 'error'

export interface AIChatMessage {
  id: string
  role: AIChatRole
  content: ReactNode
  status?: AIChatMessageStatus
  createdAt?: Date | string | number
  errorText?: ReactNode
  /** 当 content 不是字符串时，指定复制按钮写入剪贴板的纯文本 */
  copyText?: string
}

export interface AIChatSuggestion {
  id?: string
  label: ReactNode
  prompt?: string
  icon?: ReactNode
}

export type AIChatLabels = {
  region?: string
  title?: string
  subtitle?: string
  messageList?: string
  emptyTitle?: string
  emptyDescription?: string
  input?: string
  placeholder?: string
  send?: string
  stop?: string
  sendHint?: string
  copy?: string
  copied?: string
  copyFailed?: string
  regenerate?: string
  retry?: string
  thinking?: string
  scrollToBottom?: string
  assistant?: string
  system?: string
  errorFallback?: string
  close?: string
}

export interface AIChatProps {
  messages: readonly AIChatMessage[]
  /** 正在等待回复或流式输出时为 true，展示停止按钮并阻止重复提交 */
  loading?: boolean
  title?: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  headerActions?: ReactNode
  onClose?: () => void
  onSubmit?: (text: string) => void
  onStop?: () => void
  onRegenerate?: (message: AIChatMessage, index: number) => void
  suggestions?: readonly (string | AIChatSuggestion)[]
  onSuggestionClick?: (suggestion: AIChatSuggestion) => void
  placeholder?: string
  footerHint?: ReactNode
  composerActions?: ReactNode
  emptyState?: ReactNode
  defaultValue?: string
  disabled?: boolean
  labels?: AIChatLabels
  className?: string
}

const DEFAULT_LABELS: Required<AIChatLabels> = {
  region: 'AI 对话',
  title: 'AI 助手',
  subtitle: '随时为你解答业务问题',
  messageList: '对话消息',
  emptyTitle: '有什么可以帮你？',
  emptyDescription: '输入问题开始对话，或从下面的建议中选择。',
  input: '输入消息',
  placeholder: '输入消息，Enter 发送',
  send: '发送',
  stop: '停止生成',
  sendHint: 'Enter 发送 · Shift + Enter 换行',
  copy: '复制回复',
  copied: '已复制',
  copyFailed: '复制失败',
  regenerate: '重新生成',
  retry: '重试',
  thinking: '正在思考',
  scrollToBottom: '滚动到底部',
  assistant: 'AI 助手',
  system: '系统提示',
  errorFallback: '回复生成失败，请重试。',
  close: '关闭',
}

const MAX_TEXTAREA_HEIGHT = 144
const COPY_FEEDBACK_DURATION = 2000

type NormalizedSuggestion = {
  id: string
  label: ReactNode
  prompt?: string
  icon?: ReactNode
}

function normalizeSuggestion(
  suggestion: string | AIChatSuggestion,
  index: number,
): NormalizedSuggestion {
  if (typeof suggestion === 'string') {
    return {
      id: `suggestion-${index}`,
      label: suggestion,
      prompt: suggestion,
    }
  }
  return {
    id: suggestion.id ?? `suggestion-${index}`,
    label: suggestion.label,
    prompt: suggestion.prompt,
    icon: suggestion.icon,
  }
}

function hasContent(content: ReactNode) {
  return content !== undefined && content !== null && content !== ''
}

function formatMessageTime(value: Date | string | number | undefined) {
  if (value === undefined) return null
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return typeof value === 'string' ? value : null
  }
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function AIChat({
  messages,
  loading = false,
  title,
  subtitle,
  icon,
  headerActions,
  onClose,
  onSubmit,
  onStop,
  onRegenerate,
  suggestions,
  onSuggestionClick,
  placeholder,
  footerHint,
  composerActions,
  emptyState,
  defaultValue = '',
  disabled = false,
  labels,
  className,
}: AIChatProps) {
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }
  const [draft, setDraft] = React.useState(defaultValue)
  const [copyState, setCopyState] = React.useState<{
    id: string
    status: 'copied' | 'failed'
  } | null>(null)
  const [copyAnnouncement, setCopyAnnouncement] = React.useState('')
  const [atBottom, setAtBottom] = React.useState(true)
  const formRef = React.useRef<HTMLFormElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const stickToBottomRef = React.useRef(true)
  const copyTimerRef = React.useRef<number | null>(null)
  const lastCopyAnnouncementRef = React.useRef('')
  const normalizedSuggestions = (suggestions ?? []).map(normalizeSuggestion)
  const resolvedSubtitle =
    subtitle === undefined ? mergedLabels.subtitle : subtitle

  let lastAssistantIndex = -1
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role === 'assistant') {
      lastAssistantIndex = index
      break
    }
  }

  const resizeTextarea = React.useCallback(() => {
    const element = textareaRef.current
    if (!element) return
    element.style.height = 'auto'
    if (element.scrollHeight > 0) {
      element.style.height = `${Math.min(Math.max(element.scrollHeight, 36), MAX_TEXTAREA_HEIGHT)}px`
    } else {
      element.style.height = ''
    }
  }, [])

  // biome-ignore lint/correctness/useExhaustiveDependencies: 草稿变化时重新计算输入框高度。
  React.useEffect(() => {
    resizeTextarea()
  }, [draft, resizeTextarea])

  React.useEffect(
    () => () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    },
    [],
  )

  function scrollToBottom(behavior: ScrollBehavior = 'smooth') {
    const element = listRef.current
    if (!element) return
    if (
      'scrollBehavior' in element.style &&
      typeof element.scrollTo === 'function'
    ) {
      element.scrollTo({ top: element.scrollHeight, behavior })
    } else {
      element.scrollTop = element.scrollHeight
    }
    stickToBottomRef.current = true
    setAtBottom(true)
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: 只在消息列表变化时跟随滚动。
  React.useEffect(() => {
    if (stickToBottomRef.current) {
      scrollToBottom(prefersReducedMotion() ? 'auto' : 'smooth')
    }
  }, [messages])

  function handleScroll() {
    const element = listRef.current
    if (!element) return
    const distance =
      element.scrollHeight - element.scrollTop - element.clientHeight
    const nearBottom = distance <= 48
    stickToBottomRef.current = nearBottom
    setAtBottom(nearBottom)
  }

  function submitText(raw: string) {
    const text = raw.trim()
    if (!text || loading || disabled) return
    setDraft('')
    onSubmit?.(text)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submitText(draft)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey) return
    // 先阻止换行与表单隐式提交，再判断输入法组合状态。
    event.preventDefault()
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
      return
    }
    if (typeof formRef.current?.requestSubmit === 'function') {
      formRef.current.requestSubmit()
    } else {
      submitText(draft)
    }
  }

  function handleSuggestion(suggestion: NormalizedSuggestion) {
    if (loading || disabled) return
    if (onSuggestionClick) {
      onSuggestionClick(suggestion)
      return
    }
    if (suggestion.prompt?.trim()) submitText(suggestion.prompt)
  }

  function announceCopy(message: string) {
    const next =
      message === lastCopyAnnouncementRef.current ? `${message}\u00a0` : message
    lastCopyAnnouncementRef.current = next
    setCopyAnnouncement(next)
  }

  async function copyMessage(message: AIChatMessage) {
    const text =
      message.copyText ??
      (typeof message.content === 'string' ? message.content : '')
    if (!text) return
    let status: 'copied' | 'failed' = 'copied'
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('clipboard unavailable')
      }
      await navigator.clipboard.writeText(text)
    } catch {
      status = 'failed'
    }
    setCopyState({ id: message.id, status })
    announceCopy(
      status === 'copied' ? mergedLabels.copied : mergedLabels.copyFailed,
    )
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyState(null)
      setCopyAnnouncement('')
      copyTimerRef.current = null
    }, COPY_FEEDBACK_DURATION)
  }

  function renderEmptyState() {
    if (emptyState !== undefined) return emptyState
    return (
      <div className="flex h-full min-h-[220px] flex-col items-center justify-center px-4 text-center">
        <span
          aria-hidden="true"
          className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground"
        >
          <Sparkles className="size-5" />
        </span>
        <h3 className="mt-3 text-base font-semibold text-foreground">
          {mergedLabels.emptyTitle}
        </h3>
        <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
          {mergedLabels.emptyDescription}
        </p>
        {normalizedSuggestions.length > 0 ? (
          <div className="mt-4 grid w-full max-w-md gap-2 text-left sm:grid-cols-2">
            {normalizedSuggestions.map((suggestion) => (
              <button
                key={suggestion.id}
                type="button"
                disabled={loading || disabled}
                onClick={() => handleSuggestion(suggestion)}
                className="group flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
              >
                <span className="truncate">{suggestion.label}</span>
                {suggestion.icon ?? (
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                  />
                )}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    )
  }

  function renderMessage(message: AIChatMessage, index: number) {
    const status = message.status ?? 'done'
    const time = formatMessageTime(message.createdAt)

    if (message.role === 'system') {
      return (
        <div
          key={message.id}
          className="flex justify-center"
          role="note"
          aria-label={mergedLabels.system}
        >
          <p className="rounded-full bg-muted px-3 py-1 text-xs leading-5 text-muted-foreground">
            {message.content}
          </p>
        </div>
      )
    }

    if (message.role === 'user') {
      return (
        <div key={message.id} className="flex justify-end">
          <div className="flex max-w-[85%] flex-col items-end gap-1">
            <div className="whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm leading-6 text-primary-foreground">
              {message.content}
            </div>
            {time ? (
              <time className="text-[11px] tabular-nums text-muted-foreground">
                {time}
              </time>
            ) : null}
          </div>
        </div>
      )
    }

    const isPending = status === 'pending' && !hasContent(message.content)
    const isStreaming = status === 'streaming'
    const copySource =
      message.copyText ??
      (typeof message.content === 'string' ? message.content : '')
    const canCopy = status === 'done' && copySource.length > 0
    const canRegenerate =
      Boolean(onRegenerate) &&
      index === lastAssistantIndex &&
      (status === 'done' || status === 'error')
    const currentCopy = copyState?.id === message.id ? copyState.status : null

    return (
      <div key={message.id} className="flex gap-2.5">
        <span
          aria-hidden="true"
          className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-4"
        >
          <Bot />
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xs font-medium text-foreground">
              {mergedLabels.assistant}
            </span>
            {time ? (
              <time className="text-[11px] tabular-nums text-muted-foreground">
                {time}
              </time>
            ) : null}
          </div>

          {isPending ? (
            <div
              role="status"
              aria-label={mergedLabels.thinking}
              className="inline-flex items-center gap-1 rounded-2xl rounded-tl-md bg-muted px-3.5 py-3 text-muted-foreground"
            >
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-current motion-safe:animate-bounce"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
              <span className="sr-only">{mergedLabels.thinking}</span>
            </div>
          ) : (
            <div
              className={cn(
                'rounded-2xl rounded-tl-md px-3.5 py-2.5 text-sm',
                status === 'error'
                  ? 'border border-destructive/30 bg-destructive/5 text-foreground'
                  : 'bg-muted text-foreground',
              )}
            >
              {hasContent(message.content) ? (
                <div className="whitespace-pre-wrap break-words leading-6">
                  {message.content}
                  {isStreaming ? (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 rounded-[2px] bg-current motion-safe:animate-pulse"
                    />
                  ) : null}
                </div>
              ) : isStreaming ? (
                <span
                  aria-hidden="true"
                  className="inline-block h-4 w-1.5 translate-y-0.5 rounded-[2px] bg-current motion-safe:animate-pulse"
                />
              ) : null}
              {status === 'error' ? (
                <div
                  className={cn(
                    'flex items-start gap-2 text-xs leading-5 text-destructive',
                    hasContent(message.content) && 'mt-1.5',
                  )}
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  <span>{message.errorText ?? mergedLabels.errorFallback}</span>
                </div>
              ) : null}
            </div>
          )}

          {canCopy || canRegenerate ? (
            <div className="flex flex-wrap items-center gap-1">
              {canCopy ? (
                <button
                  type="button"
                  onClick={() => void copyMessage(message)}
                  className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {currentCopy === 'copied' ? (
                    <Check aria-hidden="true" className="size-3.5" />
                  ) : currentCopy === 'failed' ? (
                    <AlertCircle aria-hidden="true" className="size-3.5" />
                  ) : (
                    <Copy aria-hidden="true" className="size-3.5" />
                  )}
                  {currentCopy === 'copied'
                    ? mergedLabels.copied
                    : currentCopy === 'failed'
                      ? mergedLabels.copyFailed
                      : mergedLabels.copy}
                </button>
              ) : null}
              {canRegenerate && onRegenerate ? (
                <button
                  type="button"
                  onClick={() => onRegenerate(message, index)}
                  className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  {status === 'error'
                    ? mergedLabels.retry
                    : mergedLabels.regenerate}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <section
      aria-label={mergedLabels.region}
      className={cn(
        'flex h-full min-h-[360px] flex-col overflow-hidden rounded-xl border border-border bg-card text-foreground',
        className,
      )}
    >
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-4"
        >
          {icon ?? <Bot />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-semibold text-foreground">
              {title ?? mergedLabels.title}
            </h2>
            {loading ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-foreground">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-current motion-safe:animate-pulse"
                />
                {mergedLabels.thinking}
              </span>
            ) : null}
          </div>
          {resolvedSubtitle ? (
            <p className="truncate text-xs text-muted-foreground">
              {resolvedSubtitle}
            </p>
          ) : null}
        </div>
        {headerActions ? (
          <div className="flex shrink-0 items-center gap-1">
            {headerActions}
          </div>
        ) : null}
        {onClose ? (
          <button
            type="button"
            aria-label={mergedLabels.close}
            title={mergedLabels.close}
            onClick={onClose}
            className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        ) : null}
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={listRef}
          role="log"
          aria-label={mergedLabels.messageList}
          aria-live="polite"
          aria-relevant="additions text"
          aria-busy={loading || undefined}
          onScroll={handleScroll}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
        >
          {messages.length === 0 ? (
            renderEmptyState()
          ) : (
            <div className="space-y-5">{messages.map(renderMessage)}</div>
          )}
        </div>
        {!atBottom && messages.length > 0 ? (
          <button
            type="button"
            aria-label={mergedLabels.scrollToBottom}
            title={mergedLabels.scrollToBottom}
            onClick={() =>
              scrollToBottom(prefersReducedMotion() ? 'auto' : 'smooth')
            }
            className="absolute bottom-3 left-1/2 z-10 grid size-8 -translate-x-1/2 place-items-center rounded-full border border-border bg-card text-foreground shadow-md transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowDown aria-hidden="true" className="size-4" />
          </button>
        ) : null}
      </div>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="border-t border-border bg-card p-3"
      >
        <div className="flex items-end gap-2 rounded-xl border border-input bg-background px-2.5 py-2 transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-ring/20">
          {composerActions ? (
            <div className="flex shrink-0 items-center gap-1">
              {composerActions}
            </div>
          ) : null}
          <textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder ?? mergedLabels.placeholder}
            aria-label={mergedLabels.input}
            className="max-h-36 min-h-9 flex-1 resize-none bg-transparent px-0.5 py-1.5 text-sm leading-6 text-foreground outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
          />
          {loading && onStop ? (
            <button
              type="button"
              onClick={onStop}
              aria-label={mergedLabels.stop}
              title={mergedLabels.stop}
              className="grid size-9 shrink-0 place-items-center rounded-lg bg-foreground text-background transition-opacity hover:opacity-90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Square aria-hidden="true" className="size-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={disabled || loading || !draft.trim()}
              aria-label={mergedLabels.send}
              title={mergedLabels.send}
              className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-35"
            >
              {loading ? (
                <Loader2
                  aria-hidden="true"
                  className="size-4 motion-safe:animate-spin"
                />
              ) : (
                <ArrowUp aria-hidden="true" className="size-4" />
              )}
            </button>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-[11px] text-muted-foreground">
          <span>{footerHint ?? mergedLabels.sendHint}</span>
        </div>
      </form>

      <span role="status" aria-live="polite" className="sr-only">
        {copyAnnouncement}
      </span>
    </section>
  )
}
