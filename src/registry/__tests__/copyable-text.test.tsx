import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CopyableText } from '../ui/copyable-text'

describe('CopyableText', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('copies children text and resets feedback after resetDelay', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    const onCopy = vi.fn()

    render(
      <CopyableText showCopiedLabel resetDelay={1500} onCopy={onCopy}>
        ORD-1001
      </CopyableText>,
    )

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '复制' }))
    })

    expect(writeText).toHaveBeenCalledWith('ORD-1001')
    expect(onCopy).toHaveBeenCalledWith('ORD-1001')
    expect(screen.getByRole('button', { name: '已复制' })).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1500)
    })

    expect(screen.getByRole('button', { name: '复制' })).toBeInTheDocument()
  })

  it('copies copyText instead of masked display text', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    render(<CopyableText copyText="13812348899">138****8899</CopyableText>)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '复制' }))
    })

    expect(writeText).toHaveBeenCalledWith('13812348899')
    expect(screen.getByText('138****8899')).toBeInTheDocument()
  })

  it('falls back to execCommand when navigator.clipboard is unavailable', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    })
    const execCommand = vi.fn().mockReturnValue(true)
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
    })
    const onCopy = vi.fn()

    render(<CopyableText onCopy={onCopy}>FALLBACK-KEY</CopyableText>)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '复制' }))
    })

    expect(execCommand).toHaveBeenCalledWith('copy')
    expect(onCopy).toHaveBeenCalledWith('FALLBACK-KEY')
  })

  it('calls onCopyError and shows error label when copying fails', async () => {
    const error = new Error('permission denied')
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(error) },
      configurable: true,
    })
    const onCopyError = vi.fn()

    render(
      <CopyableText
        showCopiedLabel
        labels={{ copy: 'Copy', copied: 'Copied', copyFailed: 'Failed' }}
        onCopyError={onCopyError}
      >
        SECRET
      </CopyableText>,
    )

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    })

    expect(onCopyError).toHaveBeenCalledWith(error)
    expect(screen.getByRole('button', { name: 'Failed' })).toBeInTheDocument()
  })
})
