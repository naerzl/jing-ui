import { format, type Locale, startOfDay, subDays } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { Calendar as CalendarIcon, CircleX } from 'lucide-react'
import * as React from 'react'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export type DateRangeValue = {
  from?: Date
  to?: Date
}

export type DatePreset = {
  label: string
  value: Date | (() => Date)
}

export type DateRangePreset = {
  label: string
  value: DateRangeValue | (() => DateRangeValue)
}

export type DatePickerLabels = {
  clear?: string
  presetsHeading?: string
}

export interface DatePickerProps {
  value?: Date
  defaultValue?: Date
  onChange?: (date: Date | undefined) => void
  placeholder?: string
  formatStr?: string
  allowClear?: boolean
  presets?: readonly DatePreset[]
  disabled?: boolean
  disabledDate?: (date: Date) => boolean
  locale?: Locale
  labels?: DatePickerLabels
  align?: 'start' | 'center' | 'end'
  className?: string
  id?: string
  'aria-label'?: string
}

export interface DateRangePickerProps {
  value?: DateRangeValue
  defaultValue?: DateRangeValue
  onChange?: (range: DateRangeValue | undefined) => void
  placeholder?: string
  formatStr?: string
  separator?: string
  numberOfMonths?: number
  allowClear?: boolean
  presets?: readonly DateRangePreset[]
  disabled?: boolean
  disabledDate?: (date: Date) => boolean
  locale?: Locale
  labels?: DatePickerLabels
  align?: 'start' | 'center' | 'end'
  className?: string
  id?: string
  'aria-label'?: string
}

const DEFAULT_LABELS: Required<DatePickerLabels> = {
  clear: '清除日期',
  presetsHeading: '快捷选择',
}

export const DEFAULT_DATE_RANGE_PRESETS: readonly DateRangePreset[] = [
  {
    label: '今天',
    value: () => {
      const today = startOfDay(new Date())
      return { from: today, to: today }
    },
  },
  {
    label: '近 7 天',
    value: () => {
      const today = startOfDay(new Date())
      return { from: subDays(today, 6), to: today }
    },
  },
  {
    label: '近 30 天',
    value: () => {
      const today = startOfDay(new Date())
      return { from: subDays(today, 29), to: today }
    },
  },
]

function resolvePreset<T>(value: T | (() => T)): T {
  return typeof value === 'function' ? (value as () => T)() : value
}

export function DatePicker({
  value,
  defaultValue,
  onChange,
  placeholder = '选择日期',
  formatStr = 'yyyy-MM-dd',
  allowClear = true,
  presets,
  disabled = false,
  disabledDate,
  locale = zhCN,
  labels,
  align = 'start',
  className,
  id,
  'aria-label': ariaLabel,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [innerValue, setInnerValue] = React.useState<Date | undefined>(
    defaultValue,
  )
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : innerValue
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }
  const canClear = Boolean(allowClear && !disabled && currentValue)

  function updateValue(next: Date | undefined) {
    if (!isControlled) {
      setInnerValue(next)
    }
    onChange?.(next)
  }

  return (
    <div className={cn('relative flex w-full items-center', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-expanded={open}
            className={cn(
              'h-10 w-full justify-start gap-2 rounded-lg border-input bg-card px-3 font-normal text-foreground shadow-none hover:border-primary/30 hover:bg-card focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring/20',
              !currentValue && 'text-muted-foreground',
              canClear && 'pr-9',
            )}
          >
            <CalendarIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="truncate">
              {currentValue
                ? format(currentValue, formatStr, { locale })
                : placeholder}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align={align} className="w-auto p-0">
          <div className="flex flex-col sm:flex-row">
            {presets && presets.length > 0 ? (
              <div className="flex flex-row flex-wrap gap-1 border-b border-border p-2 sm:w-32 sm:flex-col sm:border-b-0 sm:border-r">
                <p className="hidden px-2 py-1 text-xs font-medium text-muted-foreground sm:block">
                  {mergedLabels.presetsHeading}
                </p>
                {presets.map((preset) => (
                  <Button
                    key={preset.label}
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="justify-start font-normal"
                    onClick={() => {
                      updateValue(resolvePreset(preset.value))
                      setOpen(false)
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            ) : null}
            <Calendar
              mode="single"
              locale={locale}
              selected={currentValue}
              defaultMonth={currentValue}
              disabled={disabledDate}
              onSelect={(date) => {
                updateValue(date)
                if (date) setOpen(false)
              }}
            />
          </div>
        </PopoverContent>
      </Popover>
      {canClear ? (
        <button
          type="button"
          aria-label={mergedLabels.clear}
          onClick={() => {
            updateValue(undefined)
            setOpen(false)
          }}
          className="absolute right-2.5 inline-flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <CircleX aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  )
}

function formatRangeLabel(
  range: DateRangeValue | undefined,
  formatStr: string,
  separator: string,
  locale: Locale,
) {
  if (!range?.from) return ''
  const start = format(range.from, formatStr, { locale })
  if (!range.to) return start
  return `${start}${separator}${format(range.to, formatStr, { locale })}`
}

export function DateRangePicker({
  value,
  defaultValue,
  onChange,
  placeholder = '选择日期范围',
  formatStr = 'yyyy-MM-dd',
  separator = ' 至 ',
  numberOfMonths = 2,
  allowClear = true,
  presets,
  disabled = false,
  disabledDate,
  locale = zhCN,
  labels,
  align = 'start',
  className,
  id,
  'aria-label': ariaLabel,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [innerValue, setInnerValue] = React.useState<
    DateRangeValue | undefined
  >(defaultValue)
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : innerValue
  const mergedLabels = { ...DEFAULT_LABELS, ...labels }
  const displayText = formatRangeLabel(
    currentValue,
    formatStr,
    separator,
    locale,
  )
  const canClear = Boolean(allowClear && !disabled && currentValue?.from)

  function updateValue(next: DateRangeValue | undefined) {
    if (!isControlled) {
      setInnerValue(next)
    }
    onChange?.(next)
  }

  const selectedRange = currentValue?.from
    ? { from: currentValue.from, to: currentValue.to }
    : undefined

  return (
    <div className={cn('relative flex w-full items-center', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-expanded={open}
            className={cn(
              'h-10 w-full justify-start gap-2 rounded-lg border-input bg-card px-3 font-normal text-foreground shadow-none hover:border-primary/30 hover:bg-card focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring/20',
              !displayText && 'text-muted-foreground',
              canClear && 'pr-9',
            )}
          >
            <CalendarIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="truncate">{displayText || placeholder}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align={align} className="w-auto p-0">
          <div className="flex flex-col sm:flex-row">
            {presets && presets.length > 0 ? (
              <div className="flex flex-row flex-wrap gap-1 border-b border-border p-2 sm:w-32 sm:flex-col sm:border-b-0 sm:border-r">
                <p className="hidden px-2 py-1 text-xs font-medium text-muted-foreground sm:block">
                  {mergedLabels.presetsHeading}
                </p>
                {presets.map((preset) => (
                  <Button
                    key={preset.label}
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="justify-start font-normal"
                    onClick={() => {
                      updateValue(resolvePreset(preset.value))
                      setOpen(false)
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            ) : null}
            <Calendar
              mode="range"
              locale={locale}
              numberOfMonths={numberOfMonths}
              defaultMonth={currentValue?.from}
              selected={selectedRange}
              disabled={disabledDate}
              onSelect={(nextRange) => {
                updateValue(nextRange)
              }}
            />
          </div>
        </PopoverContent>
      </Popover>
      {canClear ? (
        <button
          type="button"
          aria-label={mergedLabels.clear}
          onClick={() => {
            updateValue(undefined)
            setOpen(false)
          }}
          className="absolute right-2.5 inline-flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <CircleX aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  )
}
