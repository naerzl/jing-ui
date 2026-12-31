import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Timeline } from '../ui/timeline'

describe('Timeline', () => {
  it('renders items, tones, time and custom icons', () => {
    render(
      <Timeline
        aria-label="审批记录"
        items={[
          {
            key: 'submit',
            title: '提交申请',
            description: '张三提交了报销申请',
            time: '09:30',
            tone: 'primary',
          },
          {
            title: '财务复核',
            time: '10:15',
            tone: 'success',
            icon: <svg data-testid="custom-icon" />,
          },
          { title: '完成归档', tone: 'default' },
        ]}
      />,
    )

    const list = screen.getByRole('list', { name: '审批记录' })
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(within(items[0]).getByText('提交申请')).toBeInTheDocument()
    expect(within(items[0]).getByText('09:30')).toBeInTheDocument()
    expect(within(items[0]).getByText('张三提交了报销申请')).toBeInTheDocument()
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument()

    const markers = list.querySelectorAll('.jing-timeline-marker')
    expect(markers[0]).toHaveAttribute('data-tone', 'primary')
    expect(markers[1]).toHaveAttribute('data-tone', 'success')
    expect(markers[2]).toHaveAttribute('data-tone', 'default')
  })

  it('renders nothing for an empty item list', () => {
    const { container } = render(<Timeline items={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
