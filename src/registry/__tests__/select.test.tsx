import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

function TestSelect({
  value = 'dev',
  onValueChange,
  clearValue = '',
  labels,
}: {
  value?: string
  onValueChange?: (value: string) => void
  clearValue?: string
  labels?: { clear?: string }
}) {
  return (
    <Select
      allowClear
      value={value}
      clearValue={clearValue}
      labels={labels}
      onValueChange={onValueChange ?? (() => {})}
    >
      <SelectTrigger aria-label="环境">
        <SelectValue placeholder="选择环境" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="dev">开发环境</SelectItem>
        <SelectItem value="prod">生产环境</SelectItem>
      </SelectContent>
    </Select>
  )
}

describe('Select', () => {
  it('uses the default clear label and clears to the default value', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<TestSelect onValueChange={onValueChange} />)

    expect(screen.getByRole('combobox', { name: '环境' })).toBeInTheDocument()
    const clearButton = screen.getByRole('button', { name: '清除选择' })
    await user.click(clearButton)
    expect(onValueChange).toHaveBeenCalledWith('')
  })

  it('supports custom clear labels, custom clear values and keyboard clearing', () => {
    const onValueChange = vi.fn()
    render(
      <TestSelect
        onValueChange={onValueChange}
        clearValue="__all__"
        labels={{ clear: '清空当前环境' }}
      />,
    )

    const clearButton = screen.getByRole('button', { name: '清空当前环境' })
    expect(
      screen.queryByRole('button', { name: '清除选择' }),
    ).not.toBeInTheDocument()

    fireEvent.keyDown(clearButton, { key: 'Enter' })
    expect(onValueChange).toHaveBeenLastCalledWith('__all__')

    fireEvent.keyDown(clearButton, { key: ' ' })
    expect(onValueChange).toHaveBeenLastCalledWith('__all__')
    expect(onValueChange).toHaveBeenCalledTimes(2)
  })

  it('does not render a clear control when there is no value', () => {
    render(<TestSelect value="" />)
    expect(
      screen.queryByRole('button', { name: '清除选择' }),
    ).not.toBeInTheDocument()
  })
})
