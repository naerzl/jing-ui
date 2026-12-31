import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MetricCard } from '../ui/metric-card'

describe('MetricCard', () => {
  it('renders value slots, description, footer and inferred trend tone', () => {
    render(
      <MetricCard
        title="月度营收"
        prefix="¥"
        value="128,400"
        suffix="元"
        description="已扣除退款金额"
        icon={<svg data-testid="metric-icon" />}
        trend={{ value: '12.5%', direction: 'up', label: '较上月' }}
        footer={<span>更新于 10:30</span>}
      />,
    )

    expect(screen.getByText('月度营收')).toBeInTheDocument()
    expect(screen.getByText('128,400')).toBeInTheDocument()
    expect(screen.getByText('¥')).toBeInTheDocument()
    expect(screen.getByText('元')).toBeInTheDocument()
    expect(screen.getByText('12.5%')).toBeInTheDocument()
    expect(screen.getByText('较上月')).toBeInTheDocument()
    expect(screen.getByText('已扣除退款金额')).toBeInTheDocument()
    expect(screen.getByText('更新于 10:30')).toBeInTheDocument()
    expect(screen.getByTestId('metric-icon')).toBeInTheDocument()
    expect(screen.getByText('12.5%').parentElement).toHaveAttribute(
      'data-tone',
      'positive',
    )
  })

  it('supports explicit trend tones and neutral flat defaults', () => {
    const { rerender } = render(
      <MetricCard
        title="错误率"
        value="0.8%"
        trend={{ value: '0.2%', direction: 'up', tone: 'negative' }}
      />,
    )
    expect(screen.getByText('0.2%').parentElement).toHaveAttribute(
      'data-tone',
      'negative',
    )

    rerender(
      <MetricCard title="活跃用户" value="1,024" trend={{ value: '持平' }} />,
    )
    expect(screen.getByText('持平').parentElement).toHaveAttribute(
      'data-tone',
      'neutral',
    )
  })

  it('renders an accessible loading skeleton without the value', () => {
    render(<MetricCard title="加载指标" value="123" loading />)
    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('正在加载指标')).toBeInTheDocument()
    expect(screen.queryByText('123')).not.toBeInTheDocument()
  })
})
