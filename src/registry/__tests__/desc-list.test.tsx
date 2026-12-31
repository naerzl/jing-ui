import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DescList } from '../ui/desc-list'

const ITEMS = [
  { label: '名称', value: 'Jing UI' },
  { label: '状态', value: '已发布' },
  { label: '说明', value: '源码分发', span: 2 as const },
]

describe('DescList', () => {
  it('renders a description list with labels and values', () => {
    const { container } = render(<DescList items={ITEMS} />)

    expect(container.querySelector('dl')).toBeInTheDocument()
    expect(screen.getByText('名称')).toBeInTheDocument()
    expect(screen.getByText('Jing UI')).toBeInTheDocument()
    expect(screen.getAllByRole('term')).toHaveLength(3)
    expect(screen.getAllByRole('definition')).toHaveLength(3)
  })

  it('defaults to two columns and supports bordered and custom className', () => {
    const { container, rerender } = render(<DescList items={ITEMS} />)
    const list = container.querySelector('dl')
    expect(list).toHaveClass('grid-cols-2')
    expect(list).not.toHaveClass('border')

    rerender(
      <DescList
        items={ITEMS}
        column={3}
        bordered
        className="custom-desc-list"
      />,
    )
    expect(list).toHaveClass('grid-cols-3', 'border', 'custom-desc-list')
    expect(list).not.toHaveClass('grid-cols-2')
  })

  it('applies column spans, size density and fallback placeholder', () => {
    const { container, rerender } = render(
      <DescList
        items={[
          { label: '名称', value: 'Jing UI' },
          { label: '备注', value: undefined },
          { label: '说明', value: null, span: 2 },
        ]}
        size="sm"
      />,
    )

    const wrappers = container.querySelectorAll('dl > div')
    expect(wrappers[0]).not.toHaveClass('col-span-2')
    expect(wrappers[2]).toHaveClass('col-span-2')
    expect(container.querySelector('dt')).toHaveClass('text-[11px]')
    expect(container.querySelector('dd')).toHaveClass('text-xs')
    expect(screen.getAllByText('—')).toHaveLength(2)

    rerender(
      <DescList
        items={[
          { label: 'A', value: '1', span: 1 },
          { label: 'B', value: '2', span: 4 },
        ]}
        column={4}
      />,
    )
    const updatedWrappers = container.querySelectorAll('dl > div')
    expect(updatedWrappers[0]).toHaveClass('col-span-1')
    expect(updatedWrappers[1]).toHaveClass('col-span-4')
    expect(container.querySelector('dl')).toHaveClass('grid-cols-4')
  })

  it('renders rich ReactNode values', () => {
    render(
      <DescList
        items={[
          {
            label: '金额',
            value: <span data-testid="desc-value">¥ 2,680.00</span>,
          },
        ]}
      />,
    )

    expect(screen.getByTestId('desc-value')).toHaveTextContent('¥ 2,680.00')
  })
})
