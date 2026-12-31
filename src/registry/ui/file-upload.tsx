import {
  AlertCircle,
  CheckCircle2,
  FileArchive,
  File as FileIcon,
  FileImage,
  FileSpreadsheet,
  FileText,
  Loader2,
  RotateCcw,
  UploadCloud,
  X,
} from 'lucide-react'
import * as React from 'react'

import { cn } from '@/lib/utils'
import './file-upload.css'

export type FileUploadStatus = 'ready' | 'uploading' | 'success' | 'error'

export type FileUploadRejectReason = 'type' | 'size' | 'count' | 'duplicate'

export interface FileUploadItem {
  id: string
  name: string
  size: number
  type?: string
  file?: File
  status: FileUploadStatus
  progress: number
  error?: string
}

export interface FileUploadRequest {
  onProgress: (percent: number) => void
  signal: AbortSignal
}

export type FileUploadLabels = {
  dropzone?: string
  dropzoneActive?: string
  hint?: string
  browse?: string
  uploading?: string
  ready?: string
  success?: string
  failed?: string
  retry?: string
  remove?: string
  unsupported?: string
  tooLarge?: string
  tooMany?: string
  duplicate?: string
  errors?: string
  dismiss?: string
  progress?: string
  list?: string
}

export interface FileUploadProps {
  /** 单文件上传实现；不传时文件仅进入待上传队列，由宿主自行处理 */
  upload?: (file: File, request: FileUploadRequest) => Promise<unknown>
  multiple?: boolean
  accept?: string
  /** 单个文件大小上限，单位字节 */
  maxSize?: number
  /** 队列中的文件数量上限 */
  maxFiles?: number
  disabled?: boolean
  defaultItems?: readonly FileUploadItem[]
  onFilesChange?: (items: FileUploadItem[]) => void
  onReject?: (
    file: File,
    reason: FileUploadRejectReason,
    message: string,
  ) => void
  hint?: React.ReactNode
  labels?: FileUploadLabels
  className?: string
  listClassName?: string
}

const DEFAULT_LABELS: Required<FileUploadLabels> = {
  dropzone: '点击或拖拽文件到此处上传',
  dropzoneActive: '松开鼠标即可添加文件',
  hint: '支持拖拽或点击选择文件',
  browse: '选择文件',
  uploading: '上传中',
  ready: '待上传',
  success: '已完成',
  failed: '上传失败',
  retry: '重试',
  remove: '移除',
  unsupported: '不支持的文件类型',
  tooLarge: '文件超出大小限制',
  tooMany: '超出文件数量上限',
  duplicate: '文件已添加',
  errors: '文件未添加',
  dismiss: '关闭提示',
  progress: '上传进度',
  list: '文件列表',
}

const MAX_PROGRESS = 100

type FileUploadRejection = {
  id: string
  fileName: string
  reason: FileUploadRejectReason
  message: string
}

const ACCEPT_MIME_LABELS: Record<string, string> = {
  'application/json': 'JSON',
  'application/msword': 'Word',
  'application/pdf': 'PDF',
  'application/vnd.ms-excel': 'Excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'Word',
  'application/zip': 'ZIP',
  'text/csv': 'CSV',
  'text/plain': 'TXT',
}

const ACCEPT_FAMILY_LABELS: Record<string, string> = {
  audio: '音频',
  image: '图片',
  text: '文本',
  video: '视频',
}

function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  )
  const value = bytes / 1024 ** exponent
  const rounded =
    exponent === 0 || value >= 10 ? Math.round(value) : Number(value.toFixed(1))
  return `${rounded} ${units[exponent]}`
}

function describeAccept(accept: string) {
  return accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
    .map((token) => {
      if (token === '*/*') return '所有文件'
      if (token.startsWith('.')) return token.slice(1).toUpperCase()
      if (token.endsWith('/*')) {
        const family = token.slice(0, -2)
        return ACCEPT_FAMILY_LABELS[family] ?? `${family} 文件`
      }
      return ACCEPT_MIME_LABELS[token] ?? token
    })
    .join('、')
}

function matchesAccept(file: File, accept?: string) {
  if (!accept) return true
  const tokens = accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
  if (tokens.length === 0) return true
  const name = file.name.toLowerCase()
  const type = (file.type || '').toLowerCase()
  return tokens.some((token) => {
    if (token === '*/*') return true
    if (token.startsWith('.')) return name.endsWith(token)
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1))
    return type === token
  })
}

function getFileKey(file: File) {
  return `${file.name}|${file.size}|${file.lastModified}`
}

function getFileIcon(item: Pick<FileUploadItem, 'name' | 'type'>) {
  const type = (item.type ?? '').toLowerCase()
  const name = item.name.toLowerCase()
  if (
    type.startsWith('image/') ||
    /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/.test(name)
  ) {
    return <FileImage aria-hidden="true" />
  }
  if (/\.(zip|rar|7z|tar|gz)$/.test(name) || type.includes('zip')) {
    return <FileArchive aria-hidden="true" />
  }
  if (
    /\.(xlsx?|csv)$/.test(name) ||
    type.includes('spreadsheet') ||
    type.includes('excel')
  ) {
    return <FileSpreadsheet aria-hidden="true" />
  }
  if (
    type === 'application/pdf' ||
    /\.pdf$/.test(name) ||
    type.startsWith('text/')
  ) {
    return <FileText aria-hidden="true" />
  }
  return <FileIcon aria-hidden="true" />
}

export function FileUpload({
  upload,
  multiple = false,
  accept,
  maxSize,
  maxFiles,
  disabled = false,
  defaultItems,
  onFilesChange,
  onReject,
  hint,
  labels,
  className,
  listClassName,
}: FileUploadProps) {
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }
  const idPrefix = React.useId()
  const idCounter = React.useRef(0)
  const [items, setItems] = React.useState<FileUploadItem[]>(() => [
    ...(defaultItems ?? []),
  ])
  const [rejections, setRejections] = React.useState<FileUploadRejection[]>([])
  const [dragging, setDragging] = React.useState(false)
  const itemsRef = React.useRef(items)
  const uploadRef = React.useRef(upload)
  const labelsRef = React.useRef(mergedLabels)
  const onFilesChangeRef = React.useRef(onFilesChange)
  const controllersRef = React.useRef(new Map<string, AbortController>())
  const dragDepthRef = React.useRef(0)
  uploadRef.current = upload
  labelsRef.current = mergedLabels
  onFilesChangeRef.current = onFilesChange

  React.useEffect(() => {
    const controllers = controllersRef.current
    return () => {
      for (const controller of controllers.values()) {
        controller.abort()
      }
      controllers.clear()
    }
  }, [])

  function nextId() {
    idCounter.current += 1
    return `${idPrefix}-${idCounter.current}`
  }

  function updateItems(
    updater: (current: FileUploadItem[]) => FileUploadItem[],
  ) {
    const next = updater(itemsRef.current)
    itemsRef.current = next
    setItems(next)
    onFilesChangeRef.current?.(next)
    return next
  }

  async function executeUpload(item: FileUploadItem) {
    const send = uploadRef.current
    if (!send || !item.file) return
    controllersRef.current.get(item.id)?.abort()
    const controller = new AbortController()
    controllersRef.current.set(item.id, controller)
    try {
      await send(item.file, {
        signal: controller.signal,
        onProgress: (percent) => {
          if (controller.signal.aborted) return
          const clamped = Math.min(
            MAX_PROGRESS,
            Math.max(0, Math.round(percent)),
          )
          updateItems((current) =>
            current.map((entry) =>
              entry.id === item.id ? { ...entry, progress: clamped } : entry,
            ),
          )
        },
      })
      if (controller.signal.aborted) return
      updateItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? { ...entry, status: 'success', progress: 100, error: undefined }
            : entry,
        ),
      )
    } catch (error) {
      if (controller.signal.aborted) return
      const fallback = labelsRef.current.failed
      const message =
        error instanceof Error && error.message
          ? error.message
          : typeof error === 'string' && error
            ? error
            : fallback
      updateItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? { ...entry, status: 'error', error: message }
            : entry,
        ),
      )
    } finally {
      if (controllersRef.current.get(item.id) === controller) {
        controllersRef.current.delete(item.id)
      }
    }
  }

  function addFiles(incoming: File[]) {
    if (disabled || incoming.length === 0) return
    const current = itemsRef.current
    const nextRejections: FileUploadRejection[] = []
    const reject = (
      file: File,
      reason: FileUploadRejectReason,
      message: string,
    ) => {
      nextRejections.push({
        id: nextId(),
        fileName: file.name,
        reason,
        message,
      })
      onReject?.(file, reason, message)
    }
    const createItem = (file: File): FileUploadItem => ({
      id: nextId(),
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      status: uploadRef.current ? 'uploading' : 'ready',
      progress: 0,
    })
    const validate = (file: File): FileUploadItem | null => {
      if (!matchesAccept(file, accept)) {
        reject(file, 'type', mergedLabels.unsupported)
        return null
      }
      if (maxSize !== undefined && file.size > maxSize) {
        reject(
          file,
          'size',
          `${mergedLabels.tooLarge}（${formatFileSize(maxSize)}）`,
        )
        return null
      }
      return createItem(file)
    }

    let nextItems: FileUploadItem[] = []
    if (!multiple) {
      const [file] = incoming
      const item = validate(file)
      for (const extra of incoming.slice(1)) {
        reject(extra, 'count', `${mergedLabels.tooMany}（1 个）`)
      }
      if (item) {
        for (const controller of controllersRef.current.values()) {
          controller.abort()
        }
        controllersRef.current.clear()
        nextItems = [item]
      }
    } else {
      const existingKeys = new Set(
        current
          .map((entry) => entry.file)
          .filter((file): file is File => Boolean(file))
          .map(getFileKey),
      )
      const batchKeys = new Set<string>()
      let slots =
        maxFiles === undefined
          ? Number.POSITIVE_INFINITY
          : Math.max(0, maxFiles - current.length)
      for (const file of incoming) {
        const key = getFileKey(file)
        if (existingKeys.has(key) || batchKeys.has(key)) {
          reject(file, 'duplicate', mergedLabels.duplicate)
          continue
        }
        if (slots <= 0) {
          reject(
            file,
            'count',
            maxFiles !== undefined
              ? `${mergedLabels.tooMany}（${maxFiles} 个）`
              : mergedLabels.tooMany,
          )
          continue
        }
        const item = validate(file)
        if (!item) continue
        batchKeys.add(key)
        slots -= 1
        nextItems.push(item)
      }
    }

    setRejections(nextRejections)
    if (nextItems.length === 0) return
    updateItems((previous) =>
      multiple ? [...previous, ...nextItems] : nextItems,
    )
    if (uploadRef.current) {
      for (const item of nextItems) {
        void executeUpload(item)
      }
    }
  }

  function removeItem(id: string) {
    const controller = controllersRef.current.get(id)
    if (controller) {
      controller.abort()
      controllersRef.current.delete(id)
    }
    updateItems((current) => current.filter((item) => item.id !== id))
  }

  function retryItem(item: FileUploadItem) {
    if (disabled || !uploadRef.current || !item.file) return
    updateItems((current) =>
      current.map((entry) =>
        entry.id === item.id
          ? { ...entry, status: 'uploading', progress: 0, error: undefined }
          : entry,
      ),
    )
    void executeUpload(item)
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    addFiles(files)
  }

  function handleDragEnter(event: React.DragEvent<HTMLLabelElement>) {
    if (disabled) return
    const types = event.dataTransfer?.types
    if (types && !Array.from(types).includes('Files')) return
    event.preventDefault()
    dragDepthRef.current += 1
    setDragging(true)
  }

  function handleDragOver(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    if (disabled) return
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  }

  function handleDragLeave(event: React.DragEvent<HTMLLabelElement>) {
    if (disabled) return
    event.preventDefault()
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) setDragging(false)
  }

  function handleDrop(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    dragDepthRef.current = 0
    setDragging(false)
    if (disabled) return
    addFiles(Array.from(event.dataTransfer?.files ?? []))
  }

  const hintParts: string[] = []
  if (accept) {
    const described = describeAccept(accept)
    if (described) hintParts.push(`支持 ${described}`)
  }
  if (maxSize !== undefined) {
    hintParts.push(`单个不超过 ${formatFileSize(maxSize)}`)
  }
  if (maxFiles !== undefined) {
    hintParts.push(`最多 ${maxFiles} 个`)
  }
  const computedHint =
    hint ?? (hintParts.length > 0 ? hintParts.join('，') : mergedLabels.hint)
  const isDragging = dragging && !disabled

  return (
    <div
      className={cn('flex w-full flex-col gap-3', className)}
      data-disabled={disabled ? 'true' : undefined}
    >
      <label
        className={cn(
          'relative flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center transition-colors focus-within:ring-2 focus-within:ring-ring/40',
          !disabled && 'hover:border-primary/50 hover:bg-accent/30',
          isDragging && 'border-primary bg-accent/50',
          disabled && 'cursor-not-allowed opacity-60',
        )}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleInputChange}
        />
        <span
          aria-hidden="true"
          className={cn(
            'grid size-10 place-items-center rounded-lg border border-border bg-card text-primary shadow-xs transition-transform [&_svg]:size-5',
            isDragging && 'scale-105',
          )}
        >
          <UploadCloud />
        </span>
        <span className="mt-3 text-sm font-medium text-foreground">
          {isDragging ? mergedLabels.dropzoneActive : mergedLabels.dropzone}
        </span>
        {computedHint ? (
          <span className="mt-1 text-xs leading-5 text-muted-foreground">
            {computedHint}
          </span>
        ) : null}
        {!disabled ? (
          <span
            aria-hidden="true"
            className="mt-3 inline-flex h-8 items-center rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground shadow-xs"
          >
            {mergedLabels.browse}
          </span>
        ) : null}
      </label>

      {rejections.length > 0 ? (
        <div
          role="alert"
          aria-label={mergedLabels.errors}
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
        >
          <div className="flex items-start justify-between gap-2">
            <ul className="space-y-1">
              {rejections.map((rejection) => (
                <li key={rejection.id}>
                  <span className="font-medium">{rejection.fileName}</span>：
                  {rejection.message}
                </li>
              ))}
            </ul>
            <button
              type="button"
              aria-label={mergedLabels.dismiss}
              onClick={() => setRejections([])}
              className="-mr-1 -mt-1 grid size-6 shrink-0 place-items-center rounded-md text-destructive/80 transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {items.length > 0 ? (
        <ul
          aria-label={mergedLabels.list}
          className={cn('grid gap-2', listClassName)}
        >
          {items.map((item) => {
            const copiedText =
              item.status === 'success'
                ? mergedLabels.success
                : item.status === 'uploading'
                  ? mergedLabels.uploading
                  : item.status === 'error'
                    ? mergedLabels.failed
                    : mergedLabels.ready
            return (
              <li
                key={item.id}
                className={cn(
                  'rounded-lg border border-border bg-card px-3 py-2.5',
                  item.status === 'error' &&
                    'border-destructive/40 bg-destructive/[0.03]',
                )}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4"
                  >
                    {getFileIcon(item)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className="truncate text-sm font-medium text-foreground"
                        title={item.name}
                      >
                        {item.name}
                      </p>
                      <div className="flex shrink-0 items-center gap-0.5">
                        {item.status === 'error' &&
                        item.file &&
                        upload &&
                        !disabled ? (
                          <button
                            type="button"
                            aria-label={`${mergedLabels.retry} ${item.name}`}
                            title={mergedLabels.retry}
                            onClick={() => retryItem(item)}
                            className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <RotateCcw
                              aria-hidden="true"
                              className="size-3.5"
                            />
                          </button>
                        ) : null}
                        {!disabled ? (
                          <button
                            type="button"
                            aria-label={`${mergedLabels.remove} ${item.name}`}
                            title={mergedLabels.remove}
                            onClick={() => removeItem(item.id)}
                            className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <X aria-hidden="true" className="size-3.5" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                      <span className="tabular-nums">
                        {formatFileSize(item.size)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className="jing-upload-status inline-flex items-center gap-1"
                        data-status={item.status}
                      >
                        {item.status === 'uploading' ? (
                          <Loader2
                            aria-hidden="true"
                            className="size-3.5 motion-safe:animate-spin"
                          />
                        ) : null}
                        {item.status === 'success' ? (
                          <CheckCircle2
                            aria-hidden="true"
                            className="size-3.5"
                          />
                        ) : null}
                        {item.status === 'error' ? (
                          <AlertCircle
                            aria-hidden="true"
                            className="size-3.5"
                          />
                        ) : null}
                        {copiedText}
                      </span>
                      {item.status === 'uploading' ? (
                        <span className="tabular-nums">{item.progress}%</span>
                      ) : null}
                    </div>
                    {item.status === 'uploading' ? (
                      <progress
                        className="jing-upload-progress mt-2"
                        max={MAX_PROGRESS}
                        value={item.progress}
                        aria-label={`${mergedLabels.progress} ${item.name}`}
                      />
                    ) : null}
                    {item.status === 'error' && item.error ? (
                      <p className="mt-1 text-xs text-destructive">
                        {item.error}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
