import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { NumberInput } from '../ui/number-input'

describe('NumberInput', () => {
  it('steps within bounds and disables controls at limits', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <NumberInput
        aria-label="数量"
        defaultValue={5}
        min={0}
        max={6}
        step={2}
        onChange={onChange}
      />,
    )
    const input = screen.getByRole('spinbutton', { name: '数量' })
    expect(input).toHaveAttribute('aria-valuenow', '5')

    await user.click(screen.getByRole('button', { name: '增加' }))
    expect(onChange).toHaveBeenLastCalledWith(6)
    expect(input).toHaveValue('6')
    expect(screen.getByRole('button', { name: '增加' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: '减少' }))
    expect(onChange).toHaveBeenLastCalledWith(4)
    await user.click(screen.getByRole('button', { name: '减少' }))
    await user.click(screen.getByRole('button', { name: '减少' }))
    expect(onChange).toHaveBeenLastCalledWith(0)
    expect(screen.getByRole('button', { name: '减少' })).toBeDisabled()
  })

  it('rounds typed values to precision, clamps out-of-range input and reverts invalid text', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <NumberInput
        aria-label="折扣"
        precision={2}
        min={0}
        max={1}
        onChange={onChange}
      />,
    )
    const input = screen.getByRole('spinbutton', { name: '折扣' })

    await user.type(input, '0.555')
    expect(onChange).toHaveBeenLastCalledWith(0.56)
    expect(input).toHaveValue('0.555')
    await user.tab()
    expect(input).toHaveValue('0.56')

    await user.clear(input)
    await user.type(input, '2')
    expect(onChange).toHaveBeenLastCalledWith(1)
    expect(input).toHaveValue('2')
    await user.tab()
    expect(input).toHaveValue('1.00')

    await user.type(input, 'abc')
    await user.tab()
    expect(input).toHaveValue('1.00')
  })

  it('supports keyboard stepping, custom labels and hiding controls', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { rerender } = render(
      <NumberInput
        aria-label="步进"
        step={0.1}
        min={0}
        max={0.3}
        labels={{ increase: '加一档', decrease: '减一档' }}
        onChange={onChange}
      />,
    )
    const input = screen.getByRole('spinbutton', { name: '步进' })

    await user.click(input)
    await user.keyboard('{ArrowUp}')
    expect(onChange).toHaveBeenLastCalledWith(0.1)
    expect(input).toHaveValue('0.1')
    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(onChange).toHaveBeenLastCalledWith(0.3)
    expect(input).toHaveValue('0.3')
    expect(screen.getByRole('button', { name: '加一档' })).toBeDisabled()

    rerender(
      <NumberInput
        aria-label="步进"
        controls={false}
        readOnly
        defaultValue={3}
        onChange={onChange}
      />,
    )
    expect(
      screen.queryByRole('button', { name: '加一档' }),
    ).not.toBeInTheDocument()
    const readonlyInput = screen.getByRole('spinbutton', { name: '步进' })
    await user.click(readonlyInput)
    await user.keyboard('{ArrowUp}')
    expect(onChange).toHaveBeenCalledTimes(3)
  })
})
