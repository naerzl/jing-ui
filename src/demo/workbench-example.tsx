import { Plus, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  type ColumnDef,
  DataTable,
  type DataTableSortState,
} from '@/registry/business/data-table'
import { FilterBar, FilterBarItem } from '@/registry/business/filter-bar'
import { PageHeader } from '@/registry/business/page-header'
import { CopyableText } from '@/registry/ui/copyable-text'
import {
  DateRangePicker,
  type DateRangeValue,
  DEFAULT_DATE_RANGE_PRESETS,
} from '@/registry/ui/date-picker'
import { Input } from '@/registry/ui/input'
import { MoneyText } from '@/registry/ui/money-text'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ui/select'
import { StatusTag, type StatusTone } from '@/registry/ui/status-tag'
import { TimeText } from '@/registry/ui/time-text'

type OrderStatus = 'paid' | 'pending' | 'processing' | 'failed'

type OrderRow = {
  id: string
  customer: string
  plan: string
  amountCents: string
  status: OrderStatus
  createdAt: Date
}

const STATUS_META: Record<OrderStatus, { label: string; tone: StatusTone }> = {
  paid: { label: '已结算', tone: 'success' },
  processing: { label: '履约中', tone: 'info' },
  pending: { label: '待支付', tone: 'warning' },
  failed: { label: '已关闭', tone: 'danger' },
}

const NOW = Date.now()
const DAY_MS = 86_400_000

const INITIAL_ORDERS: OrderRow[] = [
  {
    id: 'ORD-20261229-9841',
    customer: '星航数据科技',
    plan: '企业年度版',
    amountCents: '2680000',
    status: 'paid',
    createdAt: new Date(NOW - 35 * 60_000),
  },
  {
    id: 'ORD-20261228-9730',
    customer: '青屿云研发团队',
    plan: '专业季度版',
    amountCents: '699000',
    status: 'processing',
    createdAt: new Date(NOW - 1 * DAY_MS - 2 * 3_600_000),
  },
  {
    id: 'ORD-20261226-9614',
    customer: '北辰物流集团',
    plan: '私有部署授权',
    amountCents: '12800000',
    status: 'pending',
    createdAt: new Date(NOW - 3 * DAY_MS),
  },
  {
    id: 'ORD-20261223-9502',
    customer: '禾木零售实验室',
    plan: '团队月度版',
    amountCents: '198000',
    status: 'paid',
    createdAt: new Date(NOW - 6 * DAY_MS),
  },
  {
    id: 'ORD-20261219-9428',
    customer: '澄明智造',
    plan: '专业年度版',
    amountCents: '1580000',
    status: 'failed',
    createdAt: new Date(NOW - 10 * DAY_MS),
  },
  {
    id: 'ORD-20261212-9311',
    customer: '长风金融信息',
    plan: '企业年度版',
    amountCents: '3200000',
    status: 'paid',
    createdAt: new Date(NOW - 17 * DAY_MS),
  },
]

const SAMPLE_CUSTOMERS = ['远见数字', '云帆软件', '知行制造', '明镜医疗']
const SAMPLE_PLANS = ['团队月度版', '专业季度版', '企业年度版']

type AppliedFilters = {
  keyword: string
  status: string
  range: DateRangeValue | undefined
}

const EMPTY_FILTERS: AppliedFilters = {
  keyword: '',
  status: '',
  range: undefined,
}

export function WorkbenchExample() {
  const [orders, setOrders] = useState<OrderRow[]>(INITIAL_ORDERS)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState('')
  const [range, setRange] = useState<DateRangeValue | undefined>()
  const [applied, setApplied] = useState<AppliedFilters>(EMPTY_FILTERS)
  const [sortState, setSortState] = useState<DataTableSortState | undefined>()
  const [selectedKeys, setSelectedKeys] = useState<(string | number)[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(4)
  const [notice, setNotice] = useState('')

  const filteredOrders = useMemo(() => {
    const query = applied.keyword.trim().toLowerCase()
    const next = orders.filter((row) => {
      if (
        query &&
        !`${row.id} ${row.customer} ${row.plan}`.toLowerCase().includes(query)
      ) {
        return false
      }
      if (applied.status && row.status !== applied.status) {
        return false
      }
      if (applied.range?.from) {
        const start = new Date(applied.range.from)
        start.setHours(0, 0, 0, 0)
        if (row.createdAt < start) return false
      }
      if (applied.range?.to) {
        const end = new Date(applied.range.to)
        end.setHours(23, 59, 59, 999)
        if (row.createdAt > end) return false
      }
      return true
    })

    if (!sortState) return next
    const factor = sortState.order === 'asc' ? 1 : -1
    return [...next].sort((a, b) => {
      if (sortState.key === 'amountCents') {
        return (
          (BigInt(a.amountCents) - BigInt(b.amountCents) > 0n ? 1 : -1) * factor
        )
      }
      if (sortState.key === 'createdAt') {
        return (a.createdAt.getTime() - b.createdAt.getTime()) * factor
      }
      return 0
    })
  }, [orders, applied, sortState])

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredOrders.slice(start, start + pageSize)
  }, [filteredOrders, page, pageSize])

  const columns: ColumnDef<OrderRow>[] = useMemo(
    () => [
      {
        key: 'id',
        title: '订单编号',
        width: 196,
        render: (row) => (
          <CopyableText
            copyText={row.id}
            className="font-mono text-xs"
            onCopy={() => setNotice(`已复制订单号 ${row.id}`)}
          >
            {row.id}
          </CopyableText>
        ),
      },
      {
        key: 'customer',
        title: '客户 / 方案',
        width: 170,
        render: (row) => (
          <div className="min-w-0 leading-snug">
            <div className="truncate font-medium text-foreground">
              {row.customer}
            </div>
            <div className="truncate text-xs text-muted-foreground">
              {row.plan}
            </div>
          </div>
        ),
      },
      {
        key: 'amountCents',
        title: '订单金额',
        width: 130,
        align: 'right',
        sorter: true,
        render: (row) => (
          <MoneyText
            value={row.amountCents}
            fromCents
            className="font-medium text-foreground"
          />
        ),
      },
      {
        key: 'status',
        title: '状态',
        width: 100,
        render: (row) => {
          const meta = STATUS_META[row.status]
          return <StatusTag tone={meta.tone}>{meta.label}</StatusTag>
        },
      },
      {
        key: 'createdAt',
        title: '下单时间',
        width: 120,
        sorter: true,
        render: (row) => (
          <TimeText
            value={row.createdAt}
            mode="relative"
            className="text-xs text-muted-foreground"
          />
        ),
      },
    ],
    [],
  )

  function handleAddMockOrder() {
    const seq = orders.length + 1
    const nextId = `ORD-20261229-${String(9841 + seq)}`
    const nextRow: OrderRow = {
      id: nextId,
      customer: SAMPLE_CUSTOMERS[seq % SAMPLE_CUSTOMERS.length],
      plan: SAMPLE_PLANS[seq % SAMPLE_PLANS.length],
      amountCents: String(((seq % 4) + 1) * 498000),
      status: seq % 2 === 0 ? 'paid' : 'processing',
      createdAt: new Date(),
    }
    setOrders((prev) => [nextRow, ...prev])
    setPage(1)
    setNotice(`已新增模拟订单 ${nextId}`)
  }

  function handleResetAll() {
    setOrders(INITIAL_ORDERS)
    setKeyword('')
    setStatus('')
    setRange(undefined)
    setApplied(EMPTY_FILTERS)
    setSortState(undefined)
    setSelectedKeys([])
    setPage(1)
    setNotice('已恢复初始演示数据')
  }

  return (
    <div className="w-full space-y-4 rounded-xl border border-border bg-background p-4 text-left sm:p-5">
      <PageHeader
        headingAs="h2"
        title="订单工作台"
        description="组合 PageHeader、FilterBar、DataTable、CopyableText、MoneyText、TimeText 与 StatusTag。"
        badge={<StatusTag tone="info">实时交互</StatusTag>}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleResetAll}>
              <RotateCcw className="size-3.5" />
              重置数据
            </Button>
            <Button size="sm" onClick={handleAddMockOrder}>
              <Plus className="size-3.5" />
              新建模拟订单
            </Button>
          </>
        }
        className="px-1 pt-0"
      />

      <FilterBar
        columns={3}
        visibleCount={2}
        onSubmit={() => {
          setApplied({ keyword, status, range })
          setPage(1)
          setNotice('已应用筛选条件')
        }}
        onReset={() => {
          setKeyword('')
          setStatus('')
          setRange(undefined)
          setApplied(EMPTY_FILTERS)
          setPage(1)
          setNotice('已清空筛选条件')
        }}
      >
        <FilterBarItem label="关键词" htmlFor="wb-keyword">
          <Input
            id="wb-keyword"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="搜索订单号或客户名称"
          />
        </FilterBarItem>
        <FilterBarItem label="订单状态" htmlFor="wb-status">
          <Select allowClear value={status} onValueChange={setStatus}>
            <SelectTrigger id="wb-status">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="paid">已结算</SelectItem>
                <SelectItem value="processing">履约中</SelectItem>
                <SelectItem value="pending">待支付</SelectItem>
                <SelectItem value="failed">已关闭</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </FilterBarItem>
        <FilterBarItem label="下单日期" htmlFor="wb-range" colSpan={2}>
          <DateRangePicker
            id="wb-range"
            value={range}
            onChange={setRange}
            presets={DEFAULT_DATE_RANGE_PRESETS}
          />
        </FilterBarItem>
      </FilterBar>

      <DataTable
        aria-label="订单列表"
        columns={columns}
        data={pageRows}
        rowKey="id"
        size="compact"
        scroll={{ x: 720 }}
        sortState={sortState}
        onSortChange={setSortState}
        selection={{
          selectedRowKeys: selectedKeys,
          onChange: (keys) => setSelectedKeys(keys),
        }}
        toolbar={
          <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              共{' '}
              <strong className="font-semibold text-foreground">
                {filteredOrders.length}
              </strong>{' '}
              条订单
              {selectedKeys.length > 0 ? (
                <span className="ml-2 text-primary">
                  已选 {selectedKeys.length} 项
                </span>
              ) : null}
            </span>
            {notice ? (
              <span aria-live="polite" className="text-foreground">
                {notice}
              </span>
            ) : (
              <span>点击金额/时间列可排序，点击订单号可复制</span>
            )}
          </div>
        }
        pagination={{
          page,
          pageSize,
          total: filteredOrders.length,
          pageSizeOptions: [4, 6, 10],
          onChange: (nextPage, nextSize) => {
            setPage(nextPage)
            setPageSize(nextSize)
          },
        }}
      />
    </div>
  )
}
