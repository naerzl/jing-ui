import { act, render, renderHook, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  getInputCountWrapperClassName,
  getInputValueLength,
  InputCount,
  useInputCount,
} from '../ui/input-count'

describe('input-count helpers', () => {
  it('computes input value length for strings, numbers, arrays and undefined', () => {
    expect(getInputValueLength(undefined)).toBe(0)
    expect(getInputValueLength('Jing UI')).toBe(7)
    expect(getInputValueLength(12345)).toBe(5)
    expect(getInputValueLength(['ab', 'cde'])).toBe(5)
  })

  it('extracts only layout classes for the count wrapper', () => {
    expect(getInputCountWrapperClassName(undefined)).toBeUndefined()
    expect(
      getInputCountWrapperClassName(
        'w-64! md:max-w-sm! flex-1! md:grow! basis-20 shrink-0 bg-background rounded-md',
      ),
    ).toBe('w-64! md:max-w-sm! flex-1! md:grow! basis-20 shrink-0')
    expect(getInputCountWrapperClassName('!min-w-40 md:!flex-1 text-sm')).toBe(
      '!min-w-40 md:!flex-1',
    )
    expect(getInputCountWrapperClassName('bg-card text-sm')).toBe('')
  })

  it('tracks controlled and uncontrolled lengths through useInputCount', () => {
    type Props = { value?: string; defaultValue?: string }
    const initialProps: Props = { value: undefined, defaultValue: 'ab' }
    const { result, rerender } = renderHook(
      ({ value, defaultValue }: Props) =>
        useInputCount({ value, defaultValue }),
      { initialProps },
    )

    expect(result.current[0]).toBe(2)
    act(() => result.current[1](5))
    expect(result.current[0]).toBe(5)

    rerender({ value: 'abcd', defaultValue: 'ab' })
    expect(result.current[0]).toBe(4)
  })
})

describe('InputCount', () => {
  it('renders the count with overlay layout by default and supports inline layout', () => {
    const { rerender } = render(<InputCount length={7} maxLength={24} />)
    const count = screen.getByText('7/24')
    expect(count).toHaveClass('absolute', 'bottom-2', 'right-3')

    rerender(
      <InputCount
        length={3}
        maxLength={10}
        layout="inline"
        className="custom-count"
      />,
    )
    const inlineCount = screen.getByText('3/10')
    expect(inlineCount).toHaveClass(
      'shrink-0',
      'whitespace-nowrap',
      'custom-count',
    )
    expect(inlineCount).not.toHaveClass('absolute')
  })
})
