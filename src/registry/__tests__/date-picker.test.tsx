import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  DatePicker,
  DateRangePicker,
  DEFAULT_DATE_RANGE_PRESETS,
} from '../ui/date-picker'

describe('DatePicker', () => {
  it('supports selecting a preset and clearing with custom labels', async () => {
    const user = userEvent.setup()
    const target = new Date(2026, 11, 15)
    const onChange = vi.fn()

    render(
      <DatePicker
        aria-label="发布日期"
        onChange={onChange}
        labels={{ clear: '清空发布日期', presetsHeading: '常用日期' }}
        presets={[{ label: '目标日', value: target }]}
      />,
    )

    await user.click(screen.getByRole('button', { name: '发布日期' }))
    expect(screen.getByText('常用日期')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '目标日' }))

    expect(onChange).toHaveBeenCalledWith(target)
    expect(screen.getByRole('button', { name: '发布日期' })).toHaveTextContent(
      '2026-12-15',
    )

    await user.click(screen.getByRole('button', { name: '清空发布日期' }))
    expect(onChange).toHaveBeenLastCalledWith(undefined)
    expect(screen.getByRole('button', { name: '发布日期' })).toHaveTextContent(
      '选择日期',
    )
  })

  it('supports selecting a day directly from the calendar grid', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <DatePicker
        aria-label="开始日期"
        defaultValue={new Date(2026, 11, 10)}
        onChange={onChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: '开始日期' }))
    const dayButtons = screen.getAllByRole('button', { name: /20/ })
    await user.click(dayButtons[0])

    expect(onChange).toHaveBeenCalled()
  })
})

describe('DateRangePicker', () => {
  it('applies default presets and clears selected range', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <DateRangePicker
        aria-label="统计周期"
        onChange={onChange}
        presets={DEFAULT_DATE_RANGE_PRESETS}
      />,
    )

    await user.click(screen.getByRole('button', { name: '统计周期' }))
    await user.click(screen.getByRole('button', { name: '近 7 天' }))

    expect(onChange).toHaveBeenCalledTimes(1)
    const range = onChange.mock.calls[0][0]
    expect(range?.from).toBeInstanceOf(Date)
    expect(range?.to).toBeInstanceOf(Date)

    await user.click(screen.getByRole('button', { name: '清除日期' }))
    expect(onChange).toHaveBeenLastCalledWith(undefined)
    expect(screen.getByRole('button', { name: '统计周期' })).toHaveTextContent(
      '选择日期范围',
    )
  })
})
