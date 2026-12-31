import {
  ChevronLeft,
  ChevronRight,
  RefreshCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import * as React from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export type ImageViewerItem = {
  src: string
  alt?: string
  title?: string
  thumbnail?: string
}

export type ImageViewerLabels = {
  title?: string
  open?: string
  zoomIn?: string
  zoomOut?: string
  rotate?: string
  reset?: string
  previous?: string
  next?: string
  description?: string
}

export interface ImageViewerProps {
  images: readonly ImageViewerItem[]
  columns?: 2 | 3 | 4 | 5 | 6
  labels?: ImageViewerLabels
  className?: string
  thumbnailClassName?: string
}

const DEFAULT_LABELS: Required<ImageViewerLabels> = {
  title: '图片预览',
  open: '查看图片',
  zoomIn: '放大',
  zoomOut: '缩小',
  rotate: '旋转',
  reset: '重置视图',
  previous: '上一张',
  next: '下一张',
  description: '使用方向键切换图片，按 Esc 关闭。',
}

const MIN_SCALE = 0.5
const MAX_SCALE = 3
const SCALE_STEP = 0.25

const COLUMNS: Record<NonNullable<ImageViewerProps['columns']>, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-3 sm:grid-cols-4',
  5: 'grid-cols-3 sm:grid-cols-5',
  6: 'grid-cols-4 sm:grid-cols-6',
}

const TOOLBAR_BUTTON_CLASS =
  'grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40'

function buildImageEntries(images: readonly ImageViewerItem[]) {
  const seen = new Map<string, number>()
  return images.map((image, index) => {
    const base = `${image.src}|${image.alt ?? ''}|${image.title ?? ''}`
    const occurrence = seen.get(base) ?? 0
    seen.set(base, occurrence + 1)
    return { image, index, key: `${base}-${occurrence}` }
  })
}

export function ImageViewer({
  images,
  columns = 3,
  labels,
  className,
  thumbnailClassName,
}: ImageViewerProps) {
  const [open, setOpen] = React.useState(false)
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [scale, setScale] = React.useState(1)
  const [rotation, setRotation] = React.useState(0)
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }

  if (images.length === 0) return null

  const safeIndex = Math.min(Math.max(activeIndex, 0), images.length - 1)
  const active = images[safeIndex]
  const imageEntries = buildImageEntries(images)

  function resetTransform() {
    setScale(1)
    setRotation(0)
  }

  function selectImage(index: number) {
    if (index < 0 || index >= images.length) return
    setActiveIndex(index)
    resetTransform()
  }

  function openViewer(index: number) {
    setActiveIndex(index)
    resetTransform()
    setOpen(true)
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) resetTransform()
  }

  function zoomIn() {
    setScale((current) =>
      Math.min(MAX_SCALE, Number((current + SCALE_STEP).toFixed(2))),
    )
  }

  function zoomOut() {
    setScale((current) =>
      Math.max(MIN_SCALE, Number((current - SCALE_STEP).toFixed(2))),
    )
  }

  function rotate() {
    setRotation((current) => (current + 90) % 360)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      selectImage(safeIndex - 1)
      return
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      selectImage(safeIndex + 1)
      return
    }
    if (event.key === '+' || event.key === '=') {
      event.preventDefault()
      zoomIn()
      return
    }
    if (event.key === '-') {
      event.preventDefault()
      zoomOut()
      return
    }
    if (event.key === '0') {
      event.preventDefault()
      resetTransform()
    }
  }

  return (
    <>
      <div className={cn('grid gap-3', COLUMNS[columns], className)}>
        {imageEntries.map(({ image, index, key }) => (
          <button
            key={key}
            type="button"
            aria-label={`${mergedLabels.open} ${image.alt ?? image.title ?? index + 1}`}
            onClick={() => openViewer(index)}
            className={cn(
              'group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted text-left transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
              thumbnailClassName,
            )}
          >
            <img
              src={image.thumbnail ?? image.src}
              alt={image.alt ?? image.title ?? ''}
              loading="lazy"
              className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            {image.title ? (
              <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/65 to-transparent px-2.5 pb-2 pt-6 text-xs font-medium text-white">
                {image.title}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          className="w-[min(96vw,1120px)] max-w-[min(96vw,1120px)] gap-0 overflow-hidden border-border bg-background p-0 sm:max-w-[min(96vw,1120px)]"
          onKeyDown={handleKeyDown}
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 pr-12">
            <DialogTitle className="min-w-0 truncate text-sm font-semibold text-foreground">
              {active.title ?? mergedLabels.title}
            </DialogTitle>
            <span
              aria-live="polite"
              className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground"
            >
              {safeIndex + 1} / {images.length}
            </span>
          </div>
          <DialogDescription className="sr-only">
            {active.alt ? `${active.alt}。` : ''}
            {mergedLabels.description}
          </DialogDescription>

          <div className="relative flex h-[60vh] min-h-[260px] max-h-[560px] items-center justify-center overflow-auto bg-muted/40 p-4">
            <img
              src={active.src}
              alt={active.alt ?? active.title ?? ''}
              draggable={false}
              className="max-h-full max-w-full select-none object-contain transition-transform duration-200"
              style={{
                transform: `scale(${scale}) rotate(${rotation}deg)`,
              }}
            />
            {images.length > 1 ? (
              <>
                <button
                  type="button"
                  aria-label={mergedLabels.previous}
                  disabled={safeIndex === 0}
                  onClick={() => selectImage(safeIndex - 1)}
                  className="absolute left-3 top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-border bg-background/90 text-foreground shadow-sm transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label={mergedLabels.next}
                  disabled={safeIndex === images.length - 1}
                  onClick={() => selectImage(safeIndex + 1)}
                  className="absolute right-3 top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-border bg-background/90 text-foreground shadow-sm transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
              </>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={mergedLabels.zoomOut}
                disabled={scale <= MIN_SCALE}
                onClick={zoomOut}
                className={TOOLBAR_BUTTON_CLASS}
              >
                <ZoomOut aria-hidden="true" className="size-4" />
              </button>
              <span
                aria-live="polite"
                className="w-12 text-center text-xs tabular-nums text-muted-foreground"
              >
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                aria-label={mergedLabels.zoomIn}
                disabled={scale >= MAX_SCALE}
                onClick={zoomIn}
                className={TOOLBAR_BUTTON_CLASS}
              >
                <ZoomIn aria-hidden="true" className="size-4" />
              </button>
              <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />
              <button
                type="button"
                aria-label={mergedLabels.rotate}
                onClick={rotate}
                className={TOOLBAR_BUTTON_CLASS}
              >
                <RotateCw aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                aria-label={mergedLabels.reset}
                onClick={resetTransform}
                className={TOOLBAR_BUTTON_CLASS}
              >
                <RefreshCcw aria-hidden="true" className="size-4" />
              </button>
            </div>

            {images.length > 1 ? (
              <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                {imageEntries.map(({ image, index, key }) => (
                  <button
                    key={`viewer-${key}`}
                    type="button"
                    aria-label={`${mergedLabels.open} ${index + 1}`}
                    aria-current={index === safeIndex ? 'true' : undefined}
                    onClick={() => selectImage(index)}
                    className={cn(
                      'size-10 shrink-0 overflow-hidden rounded-md border bg-muted transition-opacity focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
                      index === safeIndex
                        ? 'border-primary'
                        : 'border-border opacity-65 hover:opacity-100',
                    )}
                  >
                    <img
                      src={image.thumbnail ?? image.src}
                      alt=""
                      className="size-full object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
