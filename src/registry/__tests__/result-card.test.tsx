import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ResultCard } from '../ui/result-card'

describe('ResultCard', () => {
  it('renders the success variant with default icon, title, description and children', () => {
    const { container } = render(
      <ResultCard
        title="创建完成"
        description="可以继续配置组件。"
        className="custom-result-card"
      >
        <button type="button">返回列表</button>
      </ResultCard>,
    )

    expect(
      screen.getByRole('heading', { name: '创建完成' }),
    ).toBeInTheDocument()
    expect(screen.getByText('可以继续配置组件。')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '返回列表' })).toBeInTheDocument()
    expect(container.firstElementChild).toHaveClass('custom-result-card')

    const icon = container.querySelector('.jing-result-icon')
    expect(icon).toHaveAttribute('data-variant', 'success')
    expect(icon).toContainElement(container.querySelector('svg'))
  })

  it('maps each semantic variant to its data attribute and icon', () => {
    const { container, rerender } = render(
      <ResultCard title="需要注意" variant="warning" />,
    )
    const warningIcon = container.querySelector('.jing-result-icon')
    expect(warningIcon).toHaveAttribute('data-variant', 'warning')

    rerender(<ResultCard title="创建失败" variant="danger" />)
    expect(container.querySelector('.jing-result-icon')).toHaveAttribute(
      'data-variant',
      'danger',
    )

    rerender(<ResultCard title="准备就绪" variant="info" />)
    expect(container.querySelector('.jing-result-icon')).toHaveAttribute(
      'data-variant',
      'info',
    )
  })

  it('prefers a custom icon and omits optional sections', () => {
    const { container } = render(
      <ResultCard
        title="自定义结果"
        variant="danger"
        icon={<svg data-testid="result-icon" />}
      />,
    )

    expect(screen.getByTestId('result-icon')).toBeInTheDocument()
    expect(container.querySelector('p')).not.toBeInTheDocument()
    const icon = container.querySelector('.jing-result-icon')
    expect(icon).toContainElement(screen.getByTestId('result-icon'))
    expect(icon?.querySelectorAll('svg')).toHaveLength(1)
  })
})
