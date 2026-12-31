import { render, screen, within } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table'

function SampleTable({ wrapperClassName }: { wrapperClassName?: string }) {
  return (
    <Table
      wrapperClassName={wrapperClassName}
      className="custom-table"
      aria-label="组件列表"
    >
      <TableCaption>公开组件清单</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>名称</TableHead>
          <TableHead className="custom-head">分类</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Input</TableCell>
          <TableCell className="custom-cell">表单输入</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>共 1 项</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

describe('Table', () => {
  it('renders a full semantic table structure with caption and footer', () => {
    render(<SampleTable />)

    const table = screen.getByRole('table', { name: '组件列表' })
    expect(within(table).getByText('公开组件清单').tagName).toBe('CAPTION')
    expect(
      within(table).getByRole('columnheader', { name: '名称' }),
    ).toBeInTheDocument()
    expect(
      within(table).getByRole('cell', { name: 'Input' }),
    ).toBeInTheDocument()
    expect(within(table).getByText('共 1 项')).toBeInTheDocument()
    expect(table.querySelector('tfoot')).toBeInTheDocument()
  })

  it('applies wrapperClassName to the scroll container and className to the table', () => {
    render(<SampleTable wrapperClassName="custom-wrapper" />)

    const table = screen.getByRole('table', { name: '组件列表' })
    const wrapper = table.parentElement
    expect(wrapper).toHaveClass('custom-wrapper', 'overflow-auto')
    expect(table).toHaveClass('custom-table')

    expect(screen.getByText('分类').closest('th')).toHaveClass('custom-head')
    expect(screen.getByText('表单输入').closest('td')).toHaveClass(
      'custom-cell',
    )
  })

  it('forwards refs and native attributes to table elements', () => {
    const tableRef = createRef<HTMLTableElement>()
    const cellRef = createRef<HTMLTableCellElement>()

    render(
      <Table ref={tableRef} data-testid="table-element">
        <TableBody>
          <TableRow data-state="selected" aria-selected="true">
            <TableCell ref={cellRef} title="单元格提示">
              Alpha
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )

    expect(tableRef.current).toBe(screen.getByTestId('table-element'))
    expect(cellRef.current).toBe(screen.getByText('Alpha'))
    expect(cellRef.current).toHaveAttribute('title', '单元格提示')
    expect(screen.getByRole('row', { selected: true })).toHaveAttribute(
      'data-state',
      'selected',
    )
  })
})
