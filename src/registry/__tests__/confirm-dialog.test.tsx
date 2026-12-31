import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from '../ui/confirm-dialog'

describe('ConfirmDialog', () => {
  it('supports custom labels, danger tone, icon and cancel callback', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onCancel = vi.fn()
    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="删除项目"
        description="删除后无法恢复。"
        tone="danger"
        icon={<svg data-testid="confirm-icon" />}
        labels={{ confirm: '删除', cancel: '再想想' }}
        onCancel={onCancel}
      />,
    )

    const dialog = screen.getByRole('alertdialog')
    expect(within(dialog).getByText('删除项目')).toBeInTheDocument()
    expect(within(dialog).getByText('删除后无法恢复。')).toBeInTheDocument()
    expect(screen.getByTestId('confirm-icon')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '删除' })).toHaveClass(
      'bg-destructive',
    )

    await user.click(screen.getByRole('button', { name: '再想想' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('closes once after a synchronous confirm', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onConfirm = vi.fn()
    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="发布版本"
        description="确认发布当前版本？"
        onConfirm={onConfirm}
      />,
    )

    await user.click(screen.getByRole('button', { name: '确认' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('shows loading and waits for async confirmation to resolve', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    let resolveConfirm: (() => void) | undefined
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveConfirm = resolve
        }),
    )
    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="同步数据"
        description="即将开始同步。"
        labels={{ loading: '同步中' }}
        onConfirm={onConfirm}
      />,
    )

    await user.click(screen.getByRole('button', { name: '确认' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onOpenChange).not.toHaveBeenCalled()
    const pendingButton = screen.getByRole('button', { name: /确认/ })
    expect(pendingButton).toBeDisabled()
    expect(pendingButton).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('同步中')).toBeInTheDocument()

    resolveConfirm?.()
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '确认' })).not.toHaveAttribute(
        'aria-busy',
        'true',
      ),
    )
  })

  it('keeps the dialog open when async confirmation rejects', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onConfirm = vi.fn(() => Promise.reject(new Error('network')))
    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="提交审批"
        onConfirm={onConfirm}
      />,
    )

    await user.click(screen.getByRole('button', { name: '确认' }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '确认' })).toBeEnabled(),
    )
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})
