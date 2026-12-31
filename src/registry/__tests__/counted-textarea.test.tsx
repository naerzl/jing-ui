import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { CountedTextarea } from '../ui/counted-textarea'

describe('CountedTextarea', () => {
  it('renders the counter and updates it while typing in uncontrolled mode', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <CountedTextarea
        aria-label="说明"
        defaultValue="草稿"
        maxLength={120}
        onChange={onChange}
      />,
    )

    expect(screen.getByText('2/120')).toBeInTheDocument()
    await user.type(screen.getByLabelText('说明'), '内容')
    expect(screen.getByText('4/120')).toBeInTheDocument()
    expect(onChange).toHaveBeenCalled()
  })

  it('supports controlled values and hides the counter with showCount={false}', () => {
    const { rerender } = render(
      <CountedTextarea
        aria-label="说明"
        value="abc"
        maxLength={10}
        showCount={false}
        readOnly
      />,
    )
    expect(screen.queryByText(/\/10/)).not.toBeInTheDocument()

    rerender(
      <CountedTextarea
        aria-label="说明"
        value="abcdef"
        maxLength={10}
        readOnly
      />,
    )
    expect(screen.getByText('6/10')).toBeInTheDocument()
  })

  it('omits the counter without maxLength and forwards ref, className and native props', () => {
    const ref = createRef<HTMLTextAreaElement>()
    const { container } = render(
      <CountedTextarea
        ref={ref}
        aria-label="备注"
        defaultValue="abc"
        placeholder="填写备注"
        className="custom-counted-textarea"
      />,
    )

    expect(container.querySelector('textarea')).toBe(ref.current)
    expect(screen.getByLabelText('备注')).toHaveAttribute(
      'placeholder',
      '填写备注',
    )
    expect(container.firstElementChild).toHaveClass('custom-counted-textarea')
    expect(screen.queryByText(/\d+\/\d+/)).not.toBeInTheDocument()
  })

  it('keeps the counter in sync when the controlled value changes', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <CountedTextarea
        aria-label="说明"
        value="ab"
        maxLength={20}
        onChange={onChange}
      />,
    )
    expect(screen.getByText('2/20')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('说明'), {
      target: { value: 'abcd' },
    })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.getByText('2/20')).toBeInTheDocument()

    rerender(
      <CountedTextarea
        aria-label="说明"
        value="abcdefgh"
        maxLength={20}
        onChange={onChange}
      />,
    )
    expect(screen.getByText('8/20')).toBeInTheDocument()
  })
})
