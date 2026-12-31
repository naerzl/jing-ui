import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  MultiSelect,
  type MultiSelectOption,
  type MultiSelectProps,
} from '../ui/multi-select'

const OPTIONS: MultiSelectOption<string>[] = [
  { label: 'React', value: 'react' },
  { label: 'Vue', value: 'vue' },
  { label: 'Angular', value: 'angular', disabled: true },
  { label: 'Svelte', value: 'svelte' },
]

type StatefulProps = Omit<
  MultiSelectProps<string>,
  'options' | 'value' | 'onValueChange'
> & {
  initialValue?: string[]
  onValueChange?: (next: string[]) => void
}

function StatefulMultiSelect({
  initialValue = [],
  onValueChange,
  ...props
}: StatefulProps) {
  const [value, setValue] = useState<string[]>(initialValue)
  return (
    <MultiSelect
      {...props}
      options={OPTIONS}
      value={value}
      onValueChange={(next) => {
        setValue(next)
        onValueChange?.(next)
      }}
    />
  )
}

describe('MultiSelect', () => {
  it('uses default Chinese labels and supports selection, select all and clear', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<StatefulMultiSelect onValueChange={onValueChange} />)

    const trigger = screen.getByRole('button', { name: '多选' })
    expect(trigger).toHaveTextContent('请选择')

    await user.click(trigger)
    expect(screen.getByRole('textbox', { name: '搜索多选' })).toHaveAttribute(
      'placeholder',
      '搜索选项',
    )
    const group = screen.getByRole('group', { name: '多选选项' })
    expect(
      within(group).getByRole('checkbox', { name: 'Angular' }),
    ).toBeDisabled()

    await user.click(screen.getByRole('checkbox', { name: 'React' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['react'])
    expect(trigger).toHaveTextContent('React')
    expect(screen.getByText('已选 1 项')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '全选' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['react', 'vue', 'svelte'])
    expect(screen.getByRole('button', { name: '取消全选' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '清空' }))
    expect(onValueChange).toHaveBeenLastCalledWith([])
    expect(trigger).toHaveTextContent('请选择')
  })

  it('filters options by search text and shows empty state', async () => {
    const user = userEvent.setup()
    render(
      <StatefulMultiSelect
        aria-label="技术栈"
        searchPlaceholder="查找技术"
        emptyText="没有匹配的技术"
      />,
    )

    await user.click(screen.getByRole('button', { name: '技术栈' }))
    const search = screen.getByRole('textbox', { name: '搜索技术栈' })
    expect(search).toHaveAttribute('placeholder', '查找技术')

    await user.type(search, 'vue')
    expect(screen.getByRole('checkbox', { name: 'Vue' })).toBeInTheDocument()
    expect(
      screen.queryByRole('checkbox', { name: 'React' }),
    ).not.toBeInTheDocument()

    await user.clear(search)
    await user.type(search, '不存在')
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('没有匹配的技术')
  })

  it('hides search and bulk actions when disabled by props', async () => {
    const user = userEvent.setup()
    render(
      <StatefulMultiSelect
        aria-label="只读多选"
        searchable={false}
        allowSelectAll={false}
        allowClear={false}
      />,
    )

    await user.click(screen.getByRole('button', { name: '只读多选' }))
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: '全选' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: '清空' }),
    ).not.toBeInTheDocument()
  })
})
