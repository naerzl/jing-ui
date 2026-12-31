import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EmptyState } from '../ui/empty-state'

describe('EmptyState', () => {
  it('renders default icon, title, description and action', () => {
    const { container } = render(
      <EmptyState
        title="还没有项目"
        description="创建第一个项目开始整理组件。"
        action={<button type="button">创建项目</button>}
      />,
    )

    expect(
      screen.getByRole('heading', { name: '还没有项目' }),
    ).toBeInTheDocument()
    expect(screen.getByText('创建第一个项目开始整理组件。')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '创建项目' })).toBeInTheDocument()

    const iconWrapper = container.querySelector('[aria-hidden="true"]')
    expect(iconWrapper).toContainElement(container.querySelector('svg'))
  })

  it('omits description and action when not provided', () => {
    const { container } = render(<EmptyState title="暂无数据" />)

    expect(
      screen.getByRole('heading', { name: '暂无数据' }),
    ).toBeInTheDocument()
    expect(container.querySelector('p')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('replaces the default icon with a custom icon and custom className', () => {
    const { container } = render(
      <EmptyState
        title="暂无数据"
        className="custom-empty-state"
        icon={<svg data-testid="empty-icon" />}
      />,
    )

    expect(screen.getByTestId('empty-icon')).toBeInTheDocument()
    expect(container.querySelectorAll('svg')).toHaveLength(1)
    expect(container.firstElementChild).toHaveClass('custom-empty-state')
  })
})
