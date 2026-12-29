import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FilterBar, FilterBarItem } from '../business/filter-bar'

describe('FilterBar', () => {
  it('submits on Enter and calls onReset', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const onReset = vi.fn()

    render(
      <FilterBar onSubmit={onSubmit} onReset={onReset}>
        <FilterBarItem label="关键词" htmlFor="kw">
          <input id="kw" />
        </FilterBarItem>
      </FilterBar>,
    )

    const input = screen.getByLabelText('关键词')
    await user.type(input, '订单{Enter}')
    expect(onSubmit).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: '重置' }))
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('collapses extra items when visibleCount is exceeded', async () => {
    const user = userEvent.setup()

    render(
      <FilterBar visibleCount={1}>
        <FilterBarItem label="条件一" htmlFor="f1">
          <input id="f1" />
        </FilterBarItem>
        <FilterBarItem label="条件二" htmlFor="f2">
          <input id="f2" />
        </FilterBarItem>
      </FilterBar>,
    )

    expect(screen.getByLabelText('条件一')).toBeInTheDocument()
    expect(screen.queryByLabelText('条件二')).not.toBeInTheDocument()

    const expandButton = screen.getByRole('button', { name: '展开' })
    expect(expandButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(expandButton)
    expect(screen.getByLabelText('条件二')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '收起' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('disables submit and reset buttons while loading', () => {
    render(
      <FilterBar loading onSubmit={vi.fn()} onReset={vi.fn()}>
        <FilterBarItem label="关键词" htmlFor="kw">
          <input id="kw" />
        </FilterBarItem>
      </FilterBar>,
    )

    expect(screen.getByRole('button', { name: '查询' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '重置' })).toBeDisabled()
  })
})
