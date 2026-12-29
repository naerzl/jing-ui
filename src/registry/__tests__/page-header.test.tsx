import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PageHeader } from '../business/page-header'

describe('PageHeader', () => {
  it('renders slots and calls onBack with custom label', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()

    render(
      <PageHeader
        title="订单详情"
        description="查看支付与履约记录"
        badge={<span>已完成</span>}
        breadcrumb={<nav>订单 / 详情</nav>}
        actions={<button type="button">导出</button>}
        footer={<div>Tab 栏</div>}
        labels={{ back: '返回列表' }}
        onBack={onBack}
      />,
    )

    expect(
      screen.getByRole('heading', { level: 1, name: '订单详情' }),
    ).toBeInTheDocument()
    expect(screen.getByText('查看支付与履约记录')).toBeInTheDocument()
    expect(screen.getByText('已完成')).toBeInTheDocument()
    expect(screen.getByText('订单 / 详情')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '导出' })).toBeInTheDocument()
    expect(screen.getByText('Tab 栏')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '返回列表' }))
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('prefers custom back node over onBack button', () => {
    render(
      <PageHeader
        title="设置"
        back={<a href="#home">回到首页</a>}
        onBack={vi.fn()}
      />,
    )

    expect(screen.getByRole('link', { name: '回到首页' })).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: '返回' }),
    ).not.toBeInTheDocument()
  })
})
