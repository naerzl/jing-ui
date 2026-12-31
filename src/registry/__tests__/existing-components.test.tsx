import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { type ColumnDef, DataTable } from '../business/data-table'
import { Input } from '../ui/input'
import { MoneyText } from '../ui/money-text'
import { getPaginationItems, Pagination } from '../ui/pagination'
import { Textarea } from '../ui/textarea'

describe('MoneyText', () => {
  it('converts huge integer cents without losing precision', () => {
    const { container } = render(
      <MoneyText value="12345678901234567890" fromCents />,
    )
    expect(container.textContent).toBe('¥123,456,789,012,345,678.90')
  })

  it('renders fallback for empty or invalid cents values', () => {
    const { rerender } = render(<MoneyText value={null} fallback="暂无" />)
    expect(screen.getByText('暂无')).toBeInTheDocument()

    rerender(<MoneyText value="abc" fromCents fallback="无效金额" />)
    expect(screen.getByText('无效金额')).toBeInTheDocument()
  })
})

describe('Pagination', () => {
  it('builds ellipsis windows correctly', () => {
    expect(getPaginationItems(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(getPaginationItems(2, 10)).toEqual([
      1,
      2,
      3,
      4,
      5,
      'ellipsis-right',
      10,
    ])
    expect(getPaginationItems(6, 12)).toEqual([
      1,
      'ellipsis-left',
      4,
      5,
      6,
      7,
      8,
      'ellipsis-right',
      12,
    ])
  })

  it('triggers onChange for page navigation and respects hasNextPage', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <Pagination
        page={2}
        pageSize={10}
        total={20}
        hasNextPage
        onChange={onChange}
      />,
    )

    const nextButton = screen.getByRole('button', { name: '下一页' })
    expect(nextButton).toBeEnabled()
    await user.click(nextButton)
    expect(onChange).toHaveBeenCalledWith(3, 10)
  })

  it('supports custom aria labels while keeping Chinese defaults', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <Pagination page={2} pageSize={10} total={30} onChange={onChange} />,
    )

    expect(screen.getByRole('button', { name: '上一页' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '下一页' })).toBeInTheDocument()
    expect(
      screen.getByRole('combobox', { name: '每页条数' }),
    ).toBeInTheDocument()

    rerender(
      <Pagination
        page={2}
        pageSize={10}
        total={30}
        onChange={onChange}
        labels={{ previous: '前一页', next: '后一页', pageSize: '每页显示' }}
      />,
    )

    expect(screen.getByRole('button', { name: '前一页' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '后一页' })).toBeInTheDocument()
    expect(
      screen.getByRole('combobox', { name: '每页显示' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: '上一页' }),
    ).not.toBeInTheDocument()
  })
})

describe('Input', () => {
  it('shows count and unit suffix and enforces non-negative numbers', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <Input
        aria-label="名称"
        defaultValue="Jing"
        maxLength={10}
        showCount
        unit="字"
      />,
    )

    expect(screen.getByText('4/10')).toBeInTheDocument()
    expect(screen.getByText('字')).toBeInTheDocument()

    await user.type(screen.getByLabelText('名称'), ' UI')
    expect(screen.getByText('7/10')).toBeInTheDocument()

    const onChange = vi.fn()
    rerender(
      <Input
        aria-label="数量"
        type="number"
        min={0}
        value="5"
        onChange={onChange}
      />,
    )
    const numberInput = screen.getByLabelText('数量')
    fireEvent.change(numberInput, { target: { value: '-5' } })
    expect(onChange).not.toHaveBeenCalled()
    expect(numberInput).toHaveValue(5)

    fireEvent.change(numberInput, { target: { value: '12' } })
    expect(onChange).toHaveBeenCalledTimes(1)
  })
})

describe('Textarea', () => {
  it('forwards both Tailwind 4 trailing ! and legacy leading ! layout classes to the count wrapper', () => {
    const { rerender } = render(
      <Textarea
        aria-label="备注"
        maxLength={100}
        showCount
        className="w-64! md:max-w-sm! flex-1! md:grow! bg-background"
      />,
    )

    const trailingWrapper = screen.getByLabelText('备注').parentElement
    expect(trailingWrapper).toHaveClass(
      'w-64!',
      'md:max-w-sm!',
      'flex-1!',
      'md:grow!',
    )
    expect(trailingWrapper).not.toHaveClass('bg-background')

    rerender(
      <Textarea
        aria-label="备注"
        maxLength={100}
        showCount
        className="!min-w-40 md:!flex-1 bg-background"
      />,
    )

    const leadingWrapper = screen.getByLabelText('备注').parentElement
    expect(leadingWrapper).toHaveClass('!min-w-40', 'md:!flex-1')
    expect(leadingWrapper).not.toHaveClass('bg-background')
  })
})

describe('DataTable', () => {
  type Row = { id: string; name: string; score: number }
  const rows: Row[] = [
    { id: '1', name: 'Beta', score: 20 },
    { id: '2', name: 'Alpha', score: 10 },
  ]
  const columns: ColumnDef<Row>[] = [
    { key: 'name', title: '名称', dataIndex: 'name', sorter: true },
    { key: 'score', title: '分值', dataIndex: 'score' },
  ]

  it('sorts rows on client when onSortChange is omitted', async () => {
    const user = userEvent.setup()
    render(
      <DataTable
        aria-label="测试表"
        columns={columns}
        data={rows}
        rowKey="id"
      />,
    )

    const getOrder = () =>
      within(screen.getByRole('table'))
        .getAllByRole('row')
        .slice(1)
        .map((row) => row.textContent)

    expect(getOrder()[0]).toContain('Beta')

    await user.click(screen.getByRole('button', { name: /名称/ }))
    expect(getOrder()[0]).toContain('Alpha')
  })

  it('supports row selection and disables pagination without onChange', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <DataTable
        aria-label="选择表"
        columns={columns}
        data={rows}
        rowKey="id"
        selection={{ selectedRowKeys: [], onChange: onSelect }}
        pagination={{ page: 1, pageSize: 10, total: 30 }}
      />,
    )

    const checkboxes = screen.getAllByRole('checkbox')
    await user.click(checkboxes[1])
    expect(onSelect).toHaveBeenCalledWith(['1'], [rows[0]])

    expect(screen.getByRole('button', { name: '下一页' })).toBeDisabled()
  })

  it('renders loading and empty states cleanly', () => {
    const { rerender } = render(
      <DataTable aria-label="空表" columns={columns} data={[]} rowKey="id" />,
    )
    expect(screen.getByText('暂无数据')).toBeInTheDocument()

    rerender(
      <DataTable
        aria-label="加载表"
        columns={columns}
        data={[]}
        rowKey="id"
        loading
      />,
    )
    expect(screen.getByText('加载中...')).toBeInTheDocument()
  })

  it('supports default and custom selection aria labels for checkbox and radio selection', () => {
    const onSelect = vi.fn()
    const { rerender } = render(
      <DataTable
        aria-label="选择标签表"
        columns={columns}
        data={rows}
        rowKey="id"
        selection={{ selectedRowKeys: [], onChange: onSelect }}
      />,
    )

    expect(screen.getByRole('checkbox', { name: '全选' })).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox', { name: '选择行' })).toHaveLength(2)

    rerender(
      <DataTable
        aria-label="选择标签表"
        columns={columns}
        data={rows}
        rowKey="id"
        labels={{ selectAll: '全选当前页', selectRow: '选择该行' }}
        selection={{ selectedRowKeys: [], onChange: onSelect }}
      />,
    )

    expect(
      screen.getByRole('checkbox', { name: '全选当前页' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox', { name: '选择该行' })).toHaveLength(
      2,
    )

    rerender(
      <DataTable
        aria-label="选择标签表"
        columns={columns}
        data={rows}
        rowKey="id"
        labels={{ selectRow: '选择该行' }}
        selection={{ type: 'radio', selectedRowKeys: [], onChange: onSelect }}
      />,
    )

    expect(screen.getAllByRole('radio', { name: '选择该行' })).toHaveLength(2)
  })
})
