import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatusTag } from '../ui/status-tag'

describe('StatusTag', () => {
  it('renders neutral soft tag with a decorative dot and label by default', () => {
    const { container } = render(<StatusTag>待处理</StatusTag>)

    const tag = container.querySelector('.jing-status-tag')
    expect(tag).toHaveAttribute('data-tone', 'neutral')
    expect(tag).toHaveAttribute('data-variant', 'soft')
    expect(screen.getByText('待处理')).toBeInTheDocument()

    const dot = container.querySelector('.jing-status-dot')
    expect(dot).toHaveAttribute('aria-hidden', 'true')
  })

  it('applies tone, variant and custom className', () => {
    render(
      <StatusTag tone="warning" variant="outline" className="custom-status-tag">
        待审核
      </StatusTag>,
    )

    const tag = screen.getByText('待审核').parentElement
    expect(tag).toHaveClass('jing-status-tag', 'custom-status-tag')
    expect(tag).toHaveAttribute('data-tone', 'warning')
    expect(tag).toHaveAttribute('data-variant', 'outline')
  })

  it('hides the dot when dot is false and prefers a custom icon', () => {
    const { container, rerender } = render(
      <StatusTag tone="success" dot={false}>
        已完成
      </StatusTag>,
    )
    expect(container.querySelector('.jing-status-dot')).not.toBeInTheDocument()

    rerender(
      <StatusTag tone="success" icon={<svg data-testid="status-icon" />}>
        已完成
      </StatusTag>,
    )
    expect(screen.getByTestId('status-icon')).toBeInTheDocument()
    expect(container.querySelector('.jing-status-dot')).not.toBeInTheDocument()
  })
})
