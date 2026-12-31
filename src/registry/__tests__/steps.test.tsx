import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Steps } from '../ui/steps'

const ITEMS = [
  { title: '基本信息', description: '填写名称' },
  { title: '配置规则', description: '确定范围' },
  { title: '完成', description: '检查结果' },
]

describe('Steps', () => {
  it('uses default list label and announces step statuses', () => {
    render(<Steps items={ITEMS} current={1} />)

    const list = screen.getByRole('list', { name: '进度步骤' })
    const steps = within(list).getAllByRole('listitem')
    expect(steps).toHaveLength(3)
    expect(steps[0]).toHaveTextContent('已完成')
    expect(steps[1]).toHaveAttribute('aria-current', 'step')
    expect(steps[1]).toHaveTextContent('当前步骤')
    expect(steps[2]).toHaveTextContent('未开始')
  })

  it('supports custom labels and card layout', () => {
    render(
      <Steps
        items={ITEMS}
        current={1}
        variant="cards"
        className="custom-steps"
        labels={{
          list: '申请流程',
          completed: '已办结',
          current: '处理中',
          upcoming: '待处理',
        }}
      />,
    )

    const list = screen.getByRole('list', { name: '申请流程' })
    expect(list).toHaveClass('custom-steps', 'grid')
    const steps = within(list).getAllByRole('listitem')
    expect(steps[0]).toHaveTextContent('已办结')
    expect(steps[1]).toHaveTextContent('处理中')
    expect(steps[2]).toHaveTextContent('待处理')
    expect(screen.queryByText('进度步骤')).not.toBeInTheDocument()
  })

  it('renders nothing for an empty item list', () => {
    const { container } = render(<Steps items={[]} current={0} />)
    expect(container).toBeEmptyDOMElement()
  })
})
