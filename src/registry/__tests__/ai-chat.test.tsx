import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AIChat, type AIChatMessage } from '../business/ai-chat'

const originalClipboard = navigator.clipboard

function installClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  })
}

beforeEach(() => {
  installClipboard(vi.fn().mockResolvedValue(undefined))
})

afterEach(() => {
  Object.defineProperty(navigator, 'clipboard', {
    value: originalClipboard,
    configurable: true,
  })
})

describe('AIChat', () => {
  it('renders the empty state and submits suggestions', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(
      <AIChat
        messages={[]}
        suggestions={[
          '总结本周工单',
          { label: '查询订单', prompt: '帮我查询订单' },
        ]}
        onSubmit={onSubmit}
      />,
    )

    expect(
      screen.getByRole('heading', { name: '有什么可以帮你？' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '总结本周工单' }))
    expect(onSubmit).toHaveBeenCalledWith('总结本周工单')
    await user.click(screen.getByRole('button', { name: '查询订单' }))
    expect(onSubmit).toHaveBeenLastCalledWith('帮我查询订单')
  })

  it('submits with Enter, keeps Shift+Enter newlines and respects IME composition', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<AIChat messages={[]} onSubmit={onSubmit} />)

    const textarea = screen.getByRole('textbox', { name: '输入消息' })
    const send = screen.getByRole('button', { name: '发送' })
    expect(send).toBeDisabled()

    await user.type(textarea, '你好')
    expect(send).toBeEnabled()
    await user.keyboard('{Shift>}{Enter}{/Shift}')
    expect(onSubmit).not.toHaveBeenCalled()
    expect(textarea).toHaveValue('你好\n')

    fireEvent.keyDown(textarea, { key: 'Enter', keyCode: 229 })
    fireEvent.keyDown(textarea, { key: 'Enter', isComposing: true })
    expect(onSubmit).not.toHaveBeenCalled()

    await user.keyboard('{Enter}')
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith('你好')
    expect(textarea).toHaveValue('')

    await user.type(textarea, '按钮提交')
    await user.click(screen.getByRole('button', { name: '发送' }))
    expect(onSubmit).toHaveBeenLastCalledWith('按钮提交')
  })

  it('renders streaming, pending and system messages with a stop button', async () => {
    const user = userEvent.setup()
    const onStop = vi.fn()
    const messages: AIChatMessage[] = [
      {
        id: 'u1',
        role: 'user',
        content: '查一下订单状态',
        createdAt: '2026-12-29T09:30:00',
      },
      {
        id: 'a1',
        role: 'assistant',
        content: '正在查询订单…',
        status: 'streaming',
      },
      { id: 's1', role: 'system', content: '以上内容由 AI 生成' },
    ]
    const { rerender } = render(
      <AIChat messages={messages} loading onStop={onStop} />,
    )

    expect(screen.getByText('查一下订单状态')).toBeInTheDocument()
    expect(screen.getByText('正在查询订单…')).toBeInTheDocument()
    expect(screen.getByText('以上内容由 AI 生成')).toBeInTheDocument()
    expect(screen.getByRole('log', { name: '对话消息' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    expect(
      screen.queryByRole('button', { name: '复制回复' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('正在思考')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '停止生成' }))
    expect(onStop).toHaveBeenCalledTimes(1)

    rerender(
      <AIChat
        messages={[
          { id: 'a2', role: 'assistant', content: '', status: 'pending' },
        ]}
        loading
      />,
    )
    expect(screen.getByRole('status', { name: '正在思考' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '发送' })).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: '停止生成' }),
    ).not.toBeInTheDocument()
  })

  it('copies replies with feedback, regenerates the last reply and retries errors', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    installClipboard(writeText)
    const onRegenerate = vi.fn()
    const messages: AIChatMessage[] = [
      { id: 'u1', role: 'user', content: '你好' },
      {
        id: 'a1',
        role: 'assistant',
        content: '你好，有什么可以帮你？',
        createdAt: '2026-12-29T10:00:00',
      },
    ]
    const { rerender } = render(
      <AIChat messages={messages} onRegenerate={onRegenerate} />,
    )

    await user.click(screen.getByRole('button', { name: '复制回复' }))
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith('你好，有什么可以帮你？'),
    )
    expect(
      await screen.findByRole('button', { name: '已复制' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('已复制')

    await user.click(screen.getByRole('button', { name: '重新生成' }))
    expect(onRegenerate).toHaveBeenCalledWith(messages[1], 1)

    installClipboard(vi.fn().mockRejectedValue(new Error('denied')))
    await user.click(screen.getByRole('button', { name: '已复制' }))
    expect(
      await screen.findByRole('button', { name: '复制失败' }),
    ).toBeInTheDocument()

    const errorMessages: AIChatMessage[] = [
      {
        id: 'a2',
        role: 'assistant',
        content: '',
        status: 'error',
        errorText: '服务暂时不可用',
      },
    ]
    rerender(<AIChat messages={errorMessages} onRegenerate={onRegenerate} />)
    expect(screen.getByText('服务暂时不可用')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '重试' }))
    expect(onRegenerate).toHaveBeenLastCalledWith(errorMessages[0], 0)
  })

  it('supports custom labels, close button and composer slots', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(
      <AIChat
        messages={[]}
        title="运维助手"
        subtitle={null}
        labels={{
          emptyTitle: '开始提问',
          input: '输入运维问题',
          send: '发送问题',
          placeholder: '描述你的问题',
          close: '收起助手',
        }}
        onClose={onClose}
        composerActions={<button type="button">附件</button>}
      />,
    )

    expect(
      screen.getByRole('heading', { name: '运维助手' }),
    ).toBeInTheDocument()
    expect(screen.getByText('开始提问')).toBeInTheDocument()
    expect(
      screen.getByRole('textbox', { name: '输入运维问题' }),
    ).toHaveAttribute('placeholder', '描述你的问题')
    expect(screen.getByRole('button', { name: '附件' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '收起助手' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
