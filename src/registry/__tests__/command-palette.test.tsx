import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CommandPalette, type CommandPaletteItem } from '../ui/command-palette'

function createItems(handlers: {
  onNewOrder?: () => void
  onExport?: () => void
  onSettings?: () => void
  onHelp?: () => void
}): CommandPaletteItem[] {
  return [
    {
      id: 'new-order',
      label: '新建订单',
      description: '创建一条销售订单',
      group: '订单',
      shortcut: '⌘N',
      icon: <svg data-testid="new-order-icon" />,
      onSelect: handlers.onNewOrder ?? (() => {}),
    },
    {
      id: 'export',
      label: '导出账单',
      keywords: ['excel', 'csv'],
      group: '订单',
      onSelect: handlers.onExport ?? (() => {}),
    },
    {
      id: 'settings',
      label: '打开设置',
      group: '系统',
      disabled: true,
      onSelect: handlers.onSettings ?? (() => {}),
    },
    {
      id: 'help',
      label: '帮助中心',
      group: '系统',
      onSelect: handlers.onHelp ?? (() => {}),
    },
  ]
}

describe('CommandPalette', () => {
  it('filters by label, keywords and shows empty/loading states', async () => {
    const user = userEvent.setup()
    const items = createItems({})
    const { rerender } = render(
      <CommandPalette
        open
        onOpenChange={() => {}}
        items={items}
        shortcut="⌘K"
      />,
    )

    const input = screen.getByRole('combobox', { name: '命令面板' })
    expect(
      screen.getByRole('listbox', { name: '命令面板' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /新建订单/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /导出账单/ })).toBeInTheDocument()
    expect(screen.getByText('订单')).toBeInTheDocument()
    expect(screen.getByText('系统')).toBeInTheDocument()
    expect(screen.getByText('⌘K')).toBeInTheDocument()

    await user.type(input, 'csv')
    expect(screen.getByRole('option', { name: /导出账单/ })).toBeInTheDocument()
    expect(
      screen.queryByRole('option', { name: /新建订单/ }),
    ).not.toBeInTheDocument()

    await user.clear(input)
    await user.type(input, '工单 不存在')
    expect(screen.getByText('没有找到匹配的命令')).toBeInTheDocument()
    expect(screen.queryByRole('option')).not.toBeInTheDocument()

    rerender(<CommandPalette open onOpenChange={() => {}} items={[]} loading />)
    expect(screen.getByText('正在搜索命令…')).toBeInTheDocument()
  })

  it('navigates with the keyboard, skips disabled items and selects with Enter', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onHelp = vi.fn()
    const onNewOrder = vi.fn()
    render(
      <CommandPalette
        open
        onOpenChange={onOpenChange}
        items={createItems({ onHelp, onNewOrder })}
      />,
    )

    const input = screen.getByRole('combobox', { name: '命令面板' })
    const options = screen.getAllByRole('option')
    expect(options[0]).toHaveAttribute('aria-selected', 'true')
    expect(input).toHaveAttribute(
      'aria-activedescendant',
      expect.stringContaining('-option-0'),
    )

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: /导出账单/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: /帮助中心/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: /新建订单/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await user.keyboard('{ArrowUp}{Enter}')
    expect(onHelp).toHaveBeenCalledTimes(1)
    expect(onNewOrder).not.toHaveBeenCalled()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('selects items with mouse, respects closeOnSelect and ignores IME composition', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onExport = vi.fn()
    const onHelp = vi.fn()
    const items = createItems({ onExport, onHelp })
    const { rerender } = render(
      <CommandPalette open onOpenChange={onOpenChange} items={items} />,
    )

    const input = screen.getByRole('combobox', { name: '命令面板' })
    await user.type(input, '帮助')
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })
    expect(onHelp).not.toHaveBeenCalled()
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    expect(onHelp).not.toHaveBeenCalled()

    await user.click(screen.getByRole('option', { name: /帮助中心/ }))
    expect(onHelp).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)

    rerender(
      <CommandPalette
        open
        onOpenChange={onOpenChange}
        items={items}
        closeOnSelect={false}
      />,
    )
    await user.clear(screen.getByRole('combobox', { name: '命令面板' }))
    await user.click(screen.getByRole('option', { name: /导出账单/ }))
    expect(onExport).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledTimes(1)
  })

  it('resets the query after closing and supports a controlled query', async () => {
    const user = userEvent.setup()
    const items = createItems({})
    const { rerender } = render(
      <CommandPalette open onOpenChange={() => {}} items={items} />,
    )
    const input = screen.getByRole('combobox', { name: '命令面板' })
    await user.type(input, '导出')
    expect(input).toHaveValue('导出')

    rerender(
      <CommandPalette open={false} onOpenChange={() => {}} items={items} />,
    )
    rerender(<CommandPalette open onOpenChange={() => {}} items={items} />)
    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: '命令面板' })).toHaveValue(
        '',
      ),
    )

    const onQueryChange = vi.fn()
    rerender(
      <CommandPalette
        open
        onOpenChange={() => {}}
        items={items}
        query="订单"
        onQueryChange={onQueryChange}
      />,
    )
    const controlled = screen.getByRole('combobox', { name: '命令面板' })
    expect(controlled).toHaveValue('订单')
    expect(screen.getAllByRole('option')).toHaveLength(2)
    await user.type(controlled, 'a')
    expect(onQueryChange).toHaveBeenCalledWith('订单a')
    expect(controlled).toHaveValue('订单')
  })
})
