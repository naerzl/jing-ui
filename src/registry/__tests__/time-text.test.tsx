import { render, screen } from '@testing-library/react'
import dayjs from 'dayjs'
import { describe, expect, it } from 'vitest'
import { TimeText } from '../ui/time-text'

describe('TimeText', () => {
  it('does not mutate host dayjs global locale or register the relativeTime plugin', () => {
    expect(dayjs.locale()).toBe('en')
    const probe = dayjs(new Date(2026, 0, 7, 8, 5, 0))
    const beforeFormat = probe.format('YYYY-MM-DD dddd HH:mm')
    expect(beforeFormat).toContain('Wednesday')

    render(
      <TimeText
        value={new Date(2026, 0, 7, 8, 5, 0)}
        mode="both"
        now={new Date(2026, 0, 7, 9, 5, 0)}
      />,
    )

    expect(dayjs.locale()).toBe('en')
    expect(
      dayjs(new Date(2026, 0, 7, 8, 5, 0)).format('YYYY-MM-DD dddd HH:mm'),
    ).toBe(beforeFormat)
    expect(
      (dayjs.prototype as unknown as { fromNow?: unknown }).fromNow,
    ).toBeUndefined()
  })

  it('renders absolute, relative and both modes with Chinese defaults and fixed now', () => {
    const value = new Date(2026, 0, 10, 12, 0, 0)
    const now = new Date(2026, 0, 10, 12, 3, 0)

    const { rerender } = render(<TimeText value={value} />)
    expect(screen.getByText('2026-01-10 12:00')).toBeInTheDocument()

    rerender(<TimeText value={value} mode="relative" now={now} />)
    const relative = screen.getByText('3 分钟前')
    expect(relative).toHaveAttribute('title', '2026-01-10 12:00')

    rerender(<TimeText value={value} mode="both" now={now} />)
    const both = screen.getByText('2026-01-10 12:00')
    expect(both).toHaveAttribute('title', '3 分钟前')
  })

  it('formats relative past/future values and supports English locale', () => {
    const now = new Date(2026, 0, 10, 12, 0, 0)
    const { rerender } = render(
      <TimeText
        value={new Date(2026, 0, 10, 14, 0, 0)}
        mode="relative"
        now={now}
      />,
    )
    expect(screen.getByText('2 小时内')).toBeInTheDocument()

    rerender(
      <TimeText
        value={new Date(2026, 0, 10, 12, 0, 30)}
        mode="relative"
        now={now}
      />,
    )
    expect(screen.getByText('几秒内')).toBeInTheDocument()

    rerender(
      <TimeText
        value={new Date(2026, 0, 10, 9, 0, 0)}
        mode="relative"
        now={now}
        locale="en"
      />,
    )
    expect(screen.getByText('3 hours ago')).toBeInTheDocument()
  })

  it('formats localized weekday and month tokens without touching host locale', () => {
    const value = new Date(2026, 0, 7, 8, 5, 9)
    const { rerender } = render(
      <TimeText value={value} format="YYYY年M月D日 dddd a" />,
    )
    expect(screen.getByText('2026年1月7日 星期三 早上')).toBeInTheDocument()

    rerender(
      <TimeText
        value={value}
        format="ddd, MMM D YYYY hh:mm:ss a"
        locale="en"
      />,
    )
    expect(screen.getByText('Wed, Jan 7 2026 08:05:09 am')).toBeInTheDocument()
  })

  it('renders fallback for empty and invalid values', () => {
    const { rerender } = render(<TimeText value={null} fallback="尚未更新" />)
    expect(screen.getByText('尚未更新')).toBeInTheDocument()

    rerender(<TimeText value="not-a-date" fallback="无效时间" />)
    expect(screen.getByText('无效时间')).toBeInTheDocument()
  })
})
