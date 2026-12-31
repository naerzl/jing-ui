import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '@/components/ui/button'
import { BubblePopover, BubblePopoverClose } from '../ui/bubble-popover'

function ControlledBubble({
  onOpenChange,
}: {
  onOpenChange: (open: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <BubblePopover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        onOpenChange(next)
      }}
      trigger={<Button type="button">打开提示</Button>}
      title="确认归档？"
      actions={
        <BubblePopoverClose asChild>
          <Button type="button">收起</Button>
        </BubblePopoverClose>
      }
    >
      归档后可在回收站中恢复。
    </BubblePopover>
  )
}

describe('BubblePopover', () => {
  it('opens on trigger click and renders content, tone, arrow and close button', async () => {
    const user = userEvent.setup()
    render(
      <BubblePopover
        trigger={<Button type="button">查看说明</Button>}
        title="计费口径"
        description="按自然月结算，退款会冲减当月费用。"
        icon={<svg data-testid="bubble-icon" />}
        tone="info"
        showClose
        actions={<Button type="button">知道了</Button>}
      >
        <span>补充说明</span>
      </BubblePopover>,
    )

    const trigger = screen.getByRole('button', { name: '查看说明' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('计费口径')).not.toBeInTheDocument()

    await user.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: '计费口径' })
    expect(
      within(dialog).getByText('按自然月结算，退款会冲减当月费用。'),
    ).toBeInTheDocument()
    expect(within(dialog).getByText('补充说明')).toBeInTheDocument()
    expect(
      within(dialog).getByRole('button', { name: '知道了' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('bubble-icon').parentElement).toHaveAttribute(
      'data-tone',
      'info',
    )
    expect(dialog.querySelector('svg[width="12"]')).toBeTruthy()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')

    await user.click(within(dialog).getByRole('button', { name: '关闭气泡' }))
    await waitFor(() =>
      expect(screen.queryByText('计费口径')).not.toBeInTheDocument(),
    )
  })

  it('supports controlled open state and BubblePopoverClose in actions', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()

    render(<ControlledBubble onOpenChange={onOpenChange} />)
    await user.click(screen.getByRole('button', { name: '打开提示' }))
    expect(screen.getByText('归档后可在回收站中恢复。')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '收起' }))
    await waitFor(() =>
      expect(
        screen.queryByText('归档后可在回收站中恢复。'),
      ).not.toBeInTheDocument(),
    )
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('closes with Escape and can hide the arrow', async () => {
    const user = userEvent.setup()
    render(
      <BubblePopover
        trigger={<Button type="button">快捷键</Button>}
        description="按 Esc 关闭"
        showArrow={false}
        defaultOpen
      />,
    )

    const dialog = await screen.findByRole('dialog')
    expect(dialog.querySelector('svg[width="12"]')).toBeNull()
    await user.keyboard('{Escape}')
    await waitFor(() =>
      expect(screen.queryByText('按 Esc 关闭')).not.toBeInTheDocument(),
    )
  })
})
