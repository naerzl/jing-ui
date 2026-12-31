import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { CountedInput } from '../ui/counted-input'

describe('CountedInput', () => {
  it('renders unit and counter by default and updates the uncontrolled count', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <CountedInput
        aria-label="组件名称"
        defaultValue="Jing"
        maxLength={10}
        unit="字"
        onChange={onChange}
      />,
    )

    expect(screen.getByText('4/10')).toBeInTheDocument()
    expect(screen.getByText('字')).toBeInTheDocument()

    await user.type(screen.getByLabelText('组件名称'), ' UI')
    expect(screen.getByText('7/10')).toBeInTheDocument()
    expect(onChange).toHaveBeenCalled()
  })

  it('supports controlled values and hides the counter when disabled by props', () => {
    const { rerender, container } = render(
      <CountedInput
        aria-label="名称"
        value="Jing"
        maxLength={24}
        unit="kg"
        showCount={false}
        className="custom-counted-input"
        readOnly
      />,
    )

    expect(screen.getByText('kg')).toBeInTheDocument()
    expect(screen.queryByText(/\/24/)).not.toBeInTheDocument()
    expect(container.firstElementChild).toHaveClass('custom-counted-input')

    rerender(
      <CountedInput
        aria-label="名称"
        value="Jing UI"
        maxLength={24}
        showCount
        readOnly
      />,
    )
    expect(screen.getByText('7/24')).toBeInTheDocument()
  })

  it('omits the counter when maxLength is missing and forwards ref and native props', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(
      <CountedInput
        ref={ref}
        aria-label="备注"
        defaultValue="abc"
        placeholder="填写备注"
      />,
    )

    expect(container.querySelector('input')).toBe(ref.current)
    expect(screen.getByLabelText('备注')).toHaveAttribute(
      'placeholder',
      '填写备注',
    )
    expect(screen.queryByText(/\d+\/\d+/)).not.toBeInTheDocument()
    expect(container.querySelector('span')).not.toBeInTheDocument()
  })

  it('keeps the counter in sync when the controlled value changes', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <CountedInput
        aria-label="名称"
        value="ab"
        maxLength={8}
        onChange={onChange}
      />,
    )
    expect(screen.getByText('2/8')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('名称'), {
      target: { value: 'abcd' },
    })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.getByText('2/8')).toBeInTheDocument()

    rerender(
      <CountedInput
        aria-label="名称"
        value="abcdef"
        maxLength={8}
        onChange={onChange}
      />,
    )
    expect(screen.getByText('6/8')).toBeInTheDocument()
  })
})
