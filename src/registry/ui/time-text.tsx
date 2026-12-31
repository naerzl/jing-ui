import dayjs, { type Dayjs } from 'dayjs'

import { cn } from '@/lib/utils'

export type TimeTextLocale = 'zh-cn' | 'en'

export interface TimeTextProps {
  value: string | number | Date | null | undefined
  format?: string
  /** 显示模式：absolute=绝对，relative=相对（"3 分钟前"），both=绝对 + tooltip 相对 */
  mode?: 'absolute' | 'relative' | 'both'
  className?: string
  fallback?: string
  /** 相对时间的参考时刻，默认当前时间；传入固定值可用于稳定测试与快照。 */
  now?: string | number | Date
  /** 时间格式化与相对时间文案语言，默认中文。 */
  locale?: TimeTextLocale
}

type RelativeTimeKey =
  | 's'
  | 'm'
  | 'mm'
  | 'h'
  | 'hh'
  | 'd'
  | 'dd'
  | 'M'
  | 'MM'
  | 'y'
  | 'yy'

type RelativeTimeTemplate = {
  future: string
  past: string
} & Record<RelativeTimeKey, string>

type LocaleConfig = {
  weekdays: readonly string[]
  weekdaysShort: readonly string[]
  weekdaysMin: readonly string[]
  months: readonly string[]
  monthsShort: readonly string[]
  meridiem: (hour: number, minute: number, lowercase: boolean) => string
  relativeTime: RelativeTimeTemplate
}

type RelativeUnit = 'second' | 'minute' | 'hour' | 'day' | 'month' | 'year'

type RelativeThreshold = {
  key: RelativeTimeKey
  limit?: number
  unit?: RelativeUnit
}

const LOCALES: Record<TimeTextLocale, LocaleConfig> = {
  'zh-cn': {
    weekdays: '星期日_星期一_星期二_星期三_星期四_星期五_星期六'.split('_'),
    weekdaysShort: '周日_周一_周二_周三_周四_周五_周六'.split('_'),
    weekdaysMin: '日_一_二_三_四_五_六'.split('_'),
    months:
      '一月_二月_三月_四月_五月_六月_七月_八月_九月_十月_十一月_十二月'.split(
        '_',
      ),
    monthsShort: '1月_2月_3月_4月_5月_6月_7月_8月_9月_10月_11月_12月'.split(
      '_',
    ),
    meridiem: (hour, minute) => {
      const hm = hour * 100 + minute
      if (hm < 600) return '凌晨'
      if (hm < 900) return '早上'
      if (hm < 1100) return '上午'
      if (hm < 1300) return '中午'
      if (hm < 1800) return '下午'
      return '晚上'
    },
    relativeTime: {
      future: '%s内',
      past: '%s前',
      s: '几秒',
      m: '1 分钟',
      mm: '%d 分钟',
      h: '1 小时',
      hh: '%d 小时',
      d: '1 天',
      dd: '%d 天',
      M: '1 个月',
      MM: '%d 个月',
      y: '1 年',
      yy: '%d 年',
    },
  },
  en: {
    weekdays: 'Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday'.split(
      '_',
    ),
    weekdaysShort: 'Sun_Mon_Tue_Wed_Thu_Fri_Sat'.split('_'),
    weekdaysMin: 'Su_Mo_Tu_We_Th_Fr_Sa'.split('_'),
    months:
      'January_February_March_April_May_June_July_August_September_October_November_December'.split(
        '_',
      ),
    monthsShort: 'Jan_Feb_Mar_Apr_May_Jun_Jul_Aug_Sep_Oct_Nov_Dec'.split('_'),
    meridiem: (hour, _minute, lowercase) => {
      const value = hour < 12 ? 'AM' : 'PM'
      return lowercase ? value.toLowerCase() : value
    },
    relativeTime: {
      future: 'in %s',
      past: '%s ago',
      s: 'a few seconds',
      m: 'a minute',
      mm: '%d minutes',
      h: 'an hour',
      hh: '%d hours',
      d: 'a day',
      dd: '%d days',
      M: 'a month',
      MM: '%d months',
      y: 'a year',
      yy: '%d years',
    },
  },
}

const RELATIVE_THRESHOLDS: readonly RelativeThreshold[] = [
  { key: 's', limit: 44, unit: 'second' },
  { key: 'm', limit: 89 },
  { key: 'mm', limit: 44, unit: 'minute' },
  { key: 'h', limit: 89 },
  { key: 'hh', limit: 21, unit: 'hour' },
  { key: 'd', limit: 35 },
  { key: 'dd', limit: 25, unit: 'day' },
  { key: 'M', limit: 45 },
  { key: 'MM', limit: 10, unit: 'month' },
  { key: 'y', limit: 17 },
  { key: 'yy', unit: 'year' },
]

const FORMAT_PATTERN =
  /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g

function pad(value: number, length = 2) {
  return String(value).padStart(length, '0')
}

function formatRelativeTime(target: Dayjs, now: Dayjs, locale: TimeTextLocale) {
  const { relativeTime } = LOCALES[locale]
  let result: number | undefined
  for (let index = 0; index < RELATIVE_THRESHOLDS.length; index += 1) {
    let threshold = RELATIVE_THRESHOLDS[index]
    if (threshold.unit) {
      result = target.diff(now, threshold.unit, true)
    }
    const diff = result ?? 0
    const abs = Math.round(Math.abs(diff))
    if (threshold.limit === undefined || abs <= threshold.limit) {
      if (abs <= 1 && index > 0) {
        threshold = RELATIVE_THRESHOLDS[index - 1]
      }
      const value = relativeTime[threshold.key].replace('%d', String(abs))
      const suffix = diff > 0 ? relativeTime.future : relativeTime.past
      return suffix.replace('%s', value)
    }
  }
  return ''
}

function formatDate(target: Dayjs, format: string, locale: TimeTextLocale) {
  const date = target.toDate()
  if (Number.isNaN(date.getTime())) return 'Invalid Date'
  const config = LOCALES[locale]
  const year = date.getFullYear()
  const month = date.getMonth()
  const day = date.getDate()
  const weekday = date.getDay()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()
  const millisecond = date.getMilliseconds()
  const hour12 = hour % 12 || 12
  const utcOffset = -Math.round(date.getTimezoneOffset() / 15) * 15
  const zone = `${utcOffset >= 0 ? '+' : '-'}${pad(
    Math.floor(Math.abs(utcOffset) / 60),
  )}:${pad(Math.abs(utcOffset) % 60)}`

  function replaceToken(token: string): string {
    switch (token) {
      case 'YY':
        return String(year).slice(-2)
      case 'YYYY':
        return pad(year, 4)
      case 'M':
        return String(month + 1)
      case 'MM':
        return pad(month + 1)
      case 'MMM':
        return config.monthsShort[month]
      case 'MMMM':
        return config.months[month]
      case 'D':
        return String(day)
      case 'DD':
        return pad(day)
      case 'd':
        return String(weekday)
      case 'dd':
        return config.weekdaysMin[weekday]
      case 'ddd':
        return config.weekdaysShort[weekday]
      case 'dddd':
        return config.weekdays[weekday]
      case 'H':
        return String(hour)
      case 'HH':
        return pad(hour)
      case 'h':
        return String(hour12)
      case 'hh':
        return pad(hour12)
      case 'a':
        return config.meridiem(hour, minute, true)
      case 'A':
        return config.meridiem(hour, minute, false)
      case 'm':
        return String(minute)
      case 'mm':
        return pad(minute)
      case 's':
        return String(second)
      case 'ss':
        return pad(second)
      case 'SSS':
        return pad(millisecond, 3)
      case 'Z':
        return zone
      case 'ZZ':
        return zone.replace(':', '')
      default:
        return token
    }
  }

  return format.replace(
    FORMAT_PATTERN,
    (match, escaped: string | undefined) => escaped ?? replaceToken(match),
  )
}

function resolveNow(now?: string | number | Date) {
  if (now !== undefined) {
    const candidate = dayjs(now)
    if (candidate.isValid()) return candidate
  }
  return dayjs()
}

export function TimeText({
  value,
  format = 'YYYY-MM-DD HH:mm',
  mode = 'absolute',
  className,
  fallback = '—',
  now,
  locale = 'zh-cn',
}: TimeTextProps) {
  if (value == null || value === '') {
    return (
      <span className={cn('text-muted-foreground/70', className)}>
        {fallback}
      </span>
    )
  }
  const target = dayjs(value)
  if (!target.isValid()) {
    return (
      <span className={cn('text-muted-foreground/70', className)}>
        {fallback}
      </span>
    )
  }
  const formatted = formatDate(target, format, locale)
  if (mode === 'relative') {
    return (
      <span className={cn('tabular-nums', className)} title={formatted}>
        {formatRelativeTime(target, resolveNow(now), locale)}
      </span>
    )
  }
  if (mode === 'both') {
    return (
      <span
        className={cn('tabular-nums', className)}
        title={formatRelativeTime(target, resolveNow(now), locale)}
      >
        {formatted}
      </span>
    )
  }
  return <span className={cn('tabular-nums', className)}>{formatted}</span>
}
