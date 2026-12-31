import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TagInput } from '../ui/tag-input'

describe('TagInput', () => {
  it('adds trimmed unique tags with Enter and separators', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<TagInput aria-label="关键词" onChange={onChange} />)
    const input = screen.getByLabelText('关键词')

    await user.type(input, ' 前端 {Enter}')
    expect(screen.getByText('前端')).toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith(['前端'])

    await user.type(input, '设计{Enter}前端{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(['前端', '设计'])
    expect(screen.getAllByText('设计')).toHaveLength(1)

    await user.type(input, '后端,测试{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(['前端', '设计', '后端', '测试'])
    expect(input).toHaveValue('')
  })

  it('removes the last tag with Backspace and removes tags via button', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <TagInput
        aria-label="标签"
        defaultValue={['React', 'Vue']}
        onChange={onChange}
      />,
    )

    const input = screen.getByLabelText('标签')
    await user.click(input)
    await user.keyboard('{Backspace}')
    expect(onChange).toHaveBeenLastCalledWith(['React'])
    expect(screen.queryByText('Vue')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '移除 React' }))
    expect(onChange).toHaveBeenLastCalledWith([])
    expect(screen.queryByText('React')).not.toBeInTheDocument()
  })

  it('commits pending text on blur unless addOnBlur is false', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { rerender } = render(
      <TagInput aria-label="标签" onChange={onChange} />,
    )

    await user.type(screen.getByLabelText('标签'), '待确认')
    await user.tab()
    expect(onChange).toHaveBeenLastCalledWith(['待确认'])

    const onBlurChange = vi.fn()
    rerender(
      <TagInput aria-label="标签" addOnBlur={false} onChange={onBlurChange} />,
    )
    await user.type(screen.getByLabelText('标签'), '不提交')
    await user.tab()
    expect(onBlurChange).not.toHaveBeenCalled()
  })

  it('enforces maxTags, truncates tag length and respects custom labels', () => {
    const onChange = vi.fn()
    render(
      <TagInput
        aria-label="技能"
        maxTagLength={3}
        labels={{ remove: '删除标签' }}
        onChange={onChange}
      />,
    )
    const input = screen.getByLabelText('技能')
    fireEvent.change(input, { target: { value: 'TypeScript' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).toHaveBeenLastCalledWith(['Typ'])
    expect(
      screen.getByRole('button', { name: '删除标签 Typ' }),
    ).toBeInTheDocument()

    render(
      <TagInput
        aria-label="单个标签"
        maxTags={1}
        defaultValue={['前端']}
        labels={{ limitReached: '最多一个标签' }}
      />,
    )
    const limitedInput = screen.getByLabelText('单个标签')
    expect(limitedInput).toBeDisabled()
    expect(limitedInput).toHaveAttribute('placeholder', '最多一个标签')
  })
})
