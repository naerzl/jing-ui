import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  RotateCcw,
  ShieldCheck,
  TrendingDown,
  Wallet,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { type ColumnDef, DataTable } from '@/registry/business/data-table'
import { FilterBar, FilterBarItem } from '@/registry/business/filter-bar'
import { PageHeader } from '@/registry/business/page-header'
import { ConfirmDialog } from '@/registry/ui/confirm-dialog'
import { CopyableText } from '@/registry/ui/copyable-text'
import { CountedInput } from '@/registry/ui/counted-input'
import { CountedTextarea } from '@/registry/ui/counted-textarea'
import {
  DatePicker,
  DateRangePicker,
  type DateRangeValue,
  DEFAULT_DATE_RANGE_PRESETS,
} from '@/registry/ui/date-picker'
import { DescList } from '@/registry/ui/desc-list'
import { EmptyState } from '@/registry/ui/empty-state'
import { ImageViewer } from '@/registry/ui/image-viewer'
import { Input } from '@/registry/ui/input'
import { InputCount } from '@/registry/ui/input-count'
import { MetricCard } from '@/registry/ui/metric-card'
import { MoneyText } from '@/registry/ui/money-text'
import { MultiSelect } from '@/registry/ui/multi-select'
import { NumberInput } from '@/registry/ui/number-input'
import { Pagination } from '@/registry/ui/pagination'
import { ResultCard, type ResultVariant } from '@/registry/ui/result-card'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ui/select'
import { StatusTag } from '@/registry/ui/status-tag'
import { Steps } from '@/registry/ui/steps'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/ui/table'
import { TagInput } from '@/registry/ui/tag-input'
import { Textarea } from '@/registry/ui/textarea'
import { TimeText } from '@/registry/ui/time-text'
import { Timeline } from '@/registry/ui/timeline'
import { type ComponentId, LIBRARY_VERSION } from './component-catalog'

function ExampleField({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: ReactNode
}) {
  return (
    <div className="grid gap-2">
      <label className="text-sm font-medium" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
  )
}

function InputExample() {
  return (
    <div className="grid w-full max-w-md gap-5">
      <ExampleField label="组件名称" htmlFor="example-input">
        <Input
          id="example-input"
          defaultValue="Jing UI"
          showCount
          maxLength={24}
          unit="字"
        />
      </ExampleField>
      <ExampleField label="组件数量" htmlFor="example-number">
        <Input
          id="example-number"
          type="number"
          min={0}
          unit="个"
          placeholder="输入非负数量"
        />
      </ExampleField>
    </div>
  )
}

function TextareaExample() {
  return (
    <div className="w-full max-w-md">
      <ExampleField label="组件说明" htmlFor="example-textarea">
        <Textarea
          id="example-textarea"
          defaultValue="让组件随着你的项目一起演化。"
          showCount
          maxLength={120}
          rows={3}
        />
      </ExampleField>
    </div>
  )
}

function CountedInputExample() {
  return (
    <div className="w-full max-w-md">
      <ExampleField label="组件名称" htmlFor="example-counted-input">
        <CountedInput
          id="example-counted-input"
          defaultValue="Jing UI"
          maxLength={24}
          unit="字"
        />
      </ExampleField>
    </div>
  )
}

function CountedTextareaExample() {
  return (
    <div className="w-full max-w-md">
      <ExampleField label="设计说明" htmlFor="example-counted-textarea">
        <CountedTextarea
          id="example-counted-textarea"
          defaultValue="把设计想法写下来。"
          maxLength={120}
          rows={3}
        />
      </ExampleField>
    </div>
  )
}

function InputCountExample() {
  const [value, setValue] = useState('Jing UI')
  return (
    <div className="grid w-full max-w-md gap-3">
      <ExampleField label="试着输入内容" htmlFor="example-input-count">
        <Input
          id="example-input-count"
          value={value}
          maxLength={24}
          onChange={(event) => setValue(event.target.value)}
        />
      </ExampleField>
      <div className="flex justify-end text-muted-foreground">
        <InputCount length={value.length} maxLength={24} layout="inline" />
      </div>
    </div>
  )
}

function SelectExample() {
  const [value, setValue] = useState('dev')
  return (
    <div className="grid w-full max-w-xs gap-3">
      <ExampleField label="运行环境" htmlFor="example-select">
        <Select allowClear value={value} onValueChange={setValue}>
          <SelectTrigger id="example-select">
            <SelectValue placeholder="选择运行环境" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="dev">开发环境</SelectItem>
              <SelectItem value="test">测试环境</SelectItem>
              <SelectItem value="prod">生产环境</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </ExampleField>
      <p className="text-xs text-muted-foreground">
        可以清空选择，也可以使用方向键浏览选项。
      </p>
    </div>
  )
}

const TECH_OPTIONS = [
  { label: 'React', value: 'react' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'Tailwind CSS', value: 'tailwind' },
  { label: 'Radix UI', value: 'radix' },
  { label: 'Vite', value: 'vite' },
  { label: 'Vitest', value: 'vitest' },
] as const

function MultiSelectExample() {
  const [selected, setSelected] = useState<string[]>(['react', 'typescript'])
  return (
    <div className="grid w-full max-w-md gap-3">
      <div className="grid gap-2">
        <span className="text-sm font-medium" id="example-multi-label">
          项目技术栈
        </span>
        <MultiSelect
          aria-label="项目技术栈"
          options={TECH_OPTIONS}
          value={selected}
          onValueChange={setSelected}
          placeholder="选择技术栈"
        />
      </div>
      <p className="text-xs text-muted-foreground">
        已选择 {selected.length} 项。展开后可以搜索、全选或清空。
      </p>
    </div>
  )
}

const STEP_ITEMS = [
  { title: '选择组件', description: '查看用法与依赖' },
  { title: '安装源码', description: '加入你的项目' },
  { title: '定制主题', description: '对齐设计令牌' },
]

function StepsExample() {
  const [current, setCurrent] = useState(1)
  return (
    <div className="grid w-full gap-6">
      <Steps current={current} variant="cards" items={STEP_ITEMS} />
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={current === 0}
          onClick={() => setCurrent(current - 1)}
        >
          上一步
        </Button>
        <Button
          size="sm"
          disabled={current === STEP_ITEMS.length - 1}
          onClick={() => setCurrent(current + 1)}
        >
          下一步
        </Button>
      </div>
    </div>
  )
}

function StatusTagExample() {
  const [variant, setVariant] = useState<'soft' | 'solid' | 'outline'>('soft')
  return (
    <div className="grid w-full gap-6">
      <div className="mx-auto w-36">
        <Select
          value={variant}
          onValueChange={(value) => setVariant(value as typeof variant)}
        >
          <SelectTrigger aria-label="标签样式">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="soft">柔和底色</SelectItem>
              <SelectItem value="outline">描边样式</SelectItem>
              <SelectItem value="solid">实色样式</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <StatusTag tone="success" variant={variant}>
          已完成
        </StatusTag>
        <StatusTag tone="warning" variant={variant}>
          待处理
        </StatusTag>
        <StatusTag tone="danger" variant={variant}>
          已失败
        </StatusTag>
        <StatusTag tone="info" variant={variant}>
          运行中
        </StatusTag>
        <StatusTag tone="primary" variant={variant}>
          已发布
        </StatusTag>
      </div>
    </div>
  )
}

function EmptyStateExample() {
  const [created, setCreated] = useState(false)
  return (
    <div className="w-full max-w-lg">
      <EmptyState
        title={created ? '第一个项目已就绪' : '还没有项目'}
        description={
          created
            ? '现在可以开始添加组件，或重置这个示例。'
            : '创建第一个项目，开始整理你的组件。'
        }
        action={
          <Button
            variant={created ? 'outline' : 'default'}
            onClick={() => setCreated(!created)}
          >
            {created ? (
              <>
                <RotateCcw className="mr-2 size-4" />
                重置示例
              </>
            ) : (
              '创建项目'
            )}
          </Button>
        }
      />
    </div>
  )
}

function PaginationExample() {
  const [page, setPage] = useState(2)
  const [pageSize, setPageSize] = useState(10)
  return (
    <div className="grid justify-items-center gap-4">
      <Pagination
        page={page}
        pageSize={pageSize}
        total={124}
        onChange={(nextPage, nextSize) => {
          setPage(nextPage)
          setPageSize(nextSize)
        }}
      />
      <p className="text-xs text-muted-foreground">
        第 {page} 页，每页 {pageSize} 条，共 124 条记录
      </p>
    </div>
  )
}

function TableExample() {
  return (
    <div className="w-full overflow-hidden rounded-lg border">
      <Table aria-label="组件预览表格">
        <TableHeader>
          <TableRow>
            <TableHead>组件名称</TableHead>
            <TableHead>分类</TableHead>
            <TableHead>状态</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">Input</TableCell>
            <TableCell>表单输入</TableCell>
            <TableCell>
              <StatusTag tone="success">已发布</StatusTag>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">Data Table</TableCell>
            <TableCell>业务组件</TableCell>
            <TableCell>
              <StatusTag tone="success">已发布</StatusTag>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  )
}

function DescListExample() {
  return (
    <div className="w-full max-w-xl">
      <DescList
        column={2}
        bordered
        items={[
          { label: '项目名称', value: 'Jing UI' },
          { label: '当前版本', value: LIBRARY_VERSION },
          { label: '分发方式', value: 'GitHub shadcn registry', span: 2 },
        ]}
      />
    </div>
  )
}

function MoneyTextExample() {
  return (
    <div className="grid w-full gap-6 text-center">
      <div>
        <p className="mb-2 text-xs text-muted-foreground">大数金额 · 分转元</p>
        <p className="break-all text-2xl font-semibold tabular-nums">
          <MoneyText value="12345678901234567890" fromCents />
        </p>
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">标准金额</p>
        <p className="text-lg tabular-nums">
          <MoneyText value="2680.5" />
        </p>
      </div>
    </div>
  )
}

function TimeTextExample() {
  const [time] = useState(() => new Date(Date.now() - 3600000))
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-4 text-sm">
      <dt className="text-muted-foreground">相对时间</dt>
      <dd>
        <TimeText value={time} mode="relative" />
      </dd>
      <dt className="text-muted-foreground">完整时间</dt>
      <dd>
        <TimeText value={time} mode="both" />
      </dd>
      <dt className="text-muted-foreground">空值占位</dt>
      <dd>
        <TimeText value={null} fallback="尚未更新" />
      </dd>
    </dl>
  )
}

const RESULT_LABELS = {
  success: '创建成功',
  warning: '需要确认',
  danger: '创建失败',
  info: '准备就绪',
} as const

function ResultCardExample() {
  const [variant, setVariant] = useState<ResultVariant>('success')
  return (
    <div className="w-full max-w-md">
      <div className="mx-auto w-40">
        <Select
          value={variant}
          onValueChange={(value) => setVariant(value as ResultVariant)}
        >
          <SelectTrigger aria-label="结果状态">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {Object.entries(RESULT_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <ResultCard
        variant={variant}
        title={RESULT_LABELS[variant]}
        description="选择上方状态，查看不同的结果反馈。"
      />
    </div>
  )
}

type DemoRow = { id: string; name: string; category: string; status: string }
const ROWS: DemoRow[] = [
  { id: '1', name: 'Input', category: '表单输入', status: '已发布' },
  { id: '2', name: 'Select', category: '表单输入', status: '已发布' },
  { id: '3', name: 'Pagination', category: '导航流程', status: '已发布' },
  { id: '4', name: 'Desc List', category: '数据展示', status: '已发布' },
  { id: '5', name: 'Result Card', category: '状态反馈', status: '已发布' },
  { id: '6', name: 'Data Table', category: '业务组件', status: '已发布' },
]
const COLUMNS: ColumnDef<DemoRow>[] = [
  {
    key: 'name',
    title: '组件名称',
    dataIndex: 'name',
    sorter: true,
    width: 170,
  },
  { key: 'category', title: '分类', dataIndex: 'category', width: 120 },
  {
    key: 'status',
    title: '状态',
    width: 115,
    render: (row) => <StatusTag tone="success">{row.status}</StatusTag>,
  },
]

function DataTableExample() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(3)
  const [selectedKeys, setSelectedKeys] = useState<(string | number)[]>([])
  const [state, setState] = useState('ready')
  const rows =
    state === 'empty' ? [] : ROWS.slice((page - 1) * pageSize, page * pageSize)
  return (
    <div className="w-full">
      <DataTable
        aria-label="组件发布表格"
        columns={COLUMNS}
        data={rows}
        rowKey="id"
        loading={state === 'loading'}
        size="compact"
        toolbar={
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              已选择 {selectedKeys.length} 项
            </span>
            <div className="w-32">
              <Select value={state} onValueChange={setState}>
                <SelectTrigger className="h-8" aria-label="表格状态">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="ready">显示数据</SelectItem>
                    <SelectItem value="loading">加载状态</SelectItem>
                    <SelectItem value="empty">空数据</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        }
        selection={{
          selectedRowKeys: selectedKeys,
          onChange: (keys) => setSelectedKeys(keys),
        }}
        pagination={{
          page,
          pageSize,
          total: state === 'empty' ? 0 : ROWS.length,
          pageSizeOptions: [2, 3, 6],
          onChange: (nextPage, nextSize) => {
            setPage(nextPage)
            setPageSize(nextSize)
          },
        }}
      />
    </div>
  )
}

function DatePickerExample() {
  const [date, setDate] = useState<Date | undefined>(() => new Date())
  const [range, setRange] = useState<DateRangeValue | undefined>()
  return (
    <div className="grid w-full max-w-md gap-5">
      <ExampleField label="单日选择" htmlFor="example-date-picker">
        <DatePicker
          id="example-date-picker"
          value={date}
          onChange={setDate}
          presets={[
            { label: '今天', value: () => new Date() },
            {
              label: '7 天后',
              value: () => new Date(Date.now() + 7 * 86400000),
            },
          ]}
        />
      </ExampleField>
      <ExampleField label="日期范围" htmlFor="example-date-range-picker">
        <DateRangePicker
          id="example-date-range-picker"
          value={range}
          onChange={setRange}
          presets={DEFAULT_DATE_RANGE_PRESETS}
        />
      </ExampleField>
    </div>
  )
}

function TagInputExample() {
  const [tags, setTags] = useState<string[]>(['React', 'TypeScript'])
  return (
    <div className="grid w-full max-w-md gap-3">
      <ExampleField label="技术栈" htmlFor="example-tag-input">
        <TagInput
          id="example-tag-input"
          value={tags}
          onChange={setTags}
          maxTags={6}
          maxTagLength={16}
          placeholder="输入后按回车或逗号添加"
        />
      </ExampleField>
      <p className="text-xs text-muted-foreground">
        已添加 {tags.length} / 6 个标签；点击标签右侧按钮或按退格键移除。
      </p>
    </div>
  )
}

function NumberInputExample() {
  const [threshold, setThreshold] = useState<number | null>(20)
  return (
    <div className="grid w-full max-w-xs gap-4">
      <ExampleField label="告警阈值" htmlFor="example-number-input">
        <NumberInput
          id="example-number-input"
          value={threshold}
          onChange={setThreshold}
          min={0}
          max={100}
          step={5}
          placeholder="输入阈值"
        />
      </ExampleField>
      <p className="text-xs text-muted-foreground">
        当前值：{threshold ?? '未填写'}；范围 0–100，步长 5，支持方向键调整。
      </p>
    </div>
  )
}

function TimelineExample() {
  return (
    <div className="w-full max-w-lg">
      <Timeline
        items={[
          {
            key: 'submit',
            title: '提交报销申请',
            description: '张三提交了差旅报销，金额 ¥2,680.00。',
            time: '09:30',
            tone: 'primary',
            icon: <FileText />,
          },
          {
            key: 'review',
            title: '财务复核',
            description: '等待财务补充发票信息。',
            time: '10:15',
            tone: 'warning',
          },
          {
            key: 'approve',
            title: '审批通过',
            description: '王敏批准了本次报销申请。',
            time: '11:02',
            tone: 'success',
            icon: <ShieldCheck />,
          },
          {
            key: 'paid',
            title: '完成打款',
            description: '款项将在 1 个工作日内到账。',
            time: '待处理',
            tone: 'default',
            icon: <CheckCircle2 />,
          },
        ]}
      />
    </div>
  )
}

function makeGalleryImage(from: string, to: string, accent: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="640" height="640" fill="url(#bg)"/><circle cx="500" cy="130" r="150" fill="${accent}" fill-opacity="0.3"/><circle cx="120" cy="540" r="120" fill="#ffffff" fill-opacity="0.12"/><rect x="170" y="230" width="300" height="180" rx="32" fill="#ffffff" fill-opacity="0.16"/><circle cx="320" cy="320" r="56" fill="#ffffff" fill-opacity="0.22"/></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const GALLERY_IMAGES = [
  {
    src: makeGalleryImage('#1e3a8a', '#3b82f6', '#93c5fd'),
    alt: '产品正面',
    title: '产品正面',
  },
  {
    src: makeGalleryImage('#7c2d12', '#ea580c', '#fdba74'),
    alt: '细节特写',
    title: '细节特写',
  },
  {
    src: makeGalleryImage('#14532d', '#16a34a', '#86efac'),
    alt: '包装清单',
    title: '包装清单',
  },
  {
    src: makeGalleryImage('#4c1d95', '#7c3aed', '#c4b5fd'),
    alt: '场景展示',
    title: '场景展示',
  },
]

function ImageViewerExample() {
  return (
    <div className="grid w-full max-w-lg gap-3">
      <ImageViewer columns={4} images={GALLERY_IMAGES} />
      <p className="text-xs text-muted-foreground">
        点击缩略图打开查看器；支持缩放、旋转、重置视图以及方向键切换。
      </p>
    </div>
  )
}

function MetricCardExample() {
  const [loading, setLoading] = useState(false)
  return (
    <div className="grid w-full max-w-2xl gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <MetricCard
          title="月度营收"
          prefix="¥"
          value="268,400"
          description="已扣除退款金额"
          icon={<Wallet />}
          trend={{ value: '12.5%', direction: 'up', label: '较上月' }}
          loading={loading}
          footer="数据更新于 10:30"
        />
        <MetricCard
          title="订单退款率"
          value="1.8%"
          icon={<TrendingDown />}
          trend={{
            value: '0.6%',
            direction: 'down',
            tone: 'positive',
            label: '较上周',
          }}
          description="低于 3% 的目标阈值。"
        />
      </div>
      <div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setLoading(!loading)}
        >
          {loading ? '显示数据' : '切换加载态'}
        </Button>
      </div>
    </div>
  )
}

function ConfirmDialogExample() {
  const [open, setOpen] = useState(false)
  const [deleted, setDeleted] = useState(false)
  return (
    <div className="grid w-full max-w-md justify-items-start gap-4">
      <p className="text-sm text-muted-foreground">
        {deleted
          ? '已确认删除，操作回调在加载态结束后关闭对话框。'
          : '危险操作先确认，异步提交期间展示加载态并锁定按钮。'}
      </p>
      <Button
        variant={deleted ? 'outline' : 'destructive'}
        onClick={() => setOpen(true)}
      >
        {deleted ? '再次演示' : '删除所选记录'}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="删除所选 3 条记录？"
        description="删除后记录将无法恢复，请确认是否继续。"
        tone="danger"
        icon={<AlertTriangle />}
        labels={{ confirm: '确认删除' }}
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800))
          setDeleted(true)
        }}
      />
    </div>
  )
}

function CopyableTextExample() {
  const [lastCopied, setLastCopied] = useState('')
  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="grid gap-1.5">
        <span className="text-xs text-muted-foreground">订单编号</span>
        <CopyableText showCopiedLabel onCopy={(text) => setLastCopied(text)}>
          ORD-20261229-98412
        </CopyableText>
      </div>
      <div className="grid gap-1.5">
        <span className="text-xs text-muted-foreground">
          脱敏展示 + 复制原文
        </span>
        <CopyableText
          copyText="13812348899"
          onCopy={(text) => setLastCopied(text)}
        >
          138****8899
        </CopyableText>
      </div>
      <div className="grid gap-1.5">
        <span className="text-xs text-muted-foreground">超长文本截断</span>
        <CopyableText
          truncate
          className="max-w-xs"
          onCopy={(text) => setLastCopied(text)}
        >
          jing_live_sk_98a76c54d3e2f10987654321abcdef
        </CopyableText>
      </div>
      {lastCopied ? (
        <p className="text-xs text-muted-foreground">
          最近复制：<code className="font-mono">{lastCopied}</code>
        </p>
      ) : null}
    </div>
  )
}

function PageHeaderExample() {
  const [message, setMessage] = useState('')
  return (
    <div className="w-full rounded-xl border bg-background px-5">
      <PageHeader
        title="订单详情"
        description="查看结算信息、状态变更与操作记录。"
        badge={<StatusTag tone="success">已完成</StatusTag>}
        breadcrumb={
          <nav aria-label="面包屑" className="flex items-center gap-1.5">
            <span>订单管理</span>
            <span>/</span>
            <span className="text-foreground">ORD-98412</span>
          </nav>
        }
        onBack={() => setMessage('已触发返回回调')}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMessage('已触发导出账单')}
            >
              导出账单
            </Button>
            <Button size="sm" onClick={() => setMessage('已触发重新开票')}>
              重新开票
            </Button>
          </>
        }
        footer={
          message ? (
            <p className="text-xs text-muted-foreground">{message}</p>
          ) : (
            <div className="flex gap-4 text-xs font-medium text-muted-foreground">
              <span className="border-b-2 border-primary pb-1 text-foreground">
                概览
              </span>
              <span>支付记录</span>
              <span>操作日志</span>
            </div>
          )
        }
      />
    </div>
  )
}

function FilterBarExample() {
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState('')
  const [owner, setOwner] = useState('')
  const [range, setRange] = useState<DateRangeValue | undefined>()
  const [result, setResult] = useState('修改条件后点击查询或按回车。')

  return (
    <div className="grid w-full gap-3">
      <FilterBar
        columns={3}
        visibleCount={2}
        onSubmit={() =>
          setResult(
            `已查询：关键词=${keyword || '全部'}，状态=${status || '全部'}，负责人=${owner || '全部'}`,
          )
        }
        onReset={() => {
          setKeyword('')
          setStatus('')
          setOwner('')
          setRange(undefined)
          setResult('已重置筛选条件。')
        }}
      >
        <FilterBarItem label="关键词" htmlFor="filter-keyword">
          <Input
            id="filter-keyword"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="输入名称或编号"
          />
        </FilterBarItem>
        <FilterBarItem label="状态" htmlFor="filter-status">
          <Select allowClear value={status} onValueChange={setStatus}>
            <SelectTrigger id="filter-status">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="active">启用中</SelectItem>
                <SelectItem value="paused">已暂停</SelectItem>
                <SelectItem value="archived">已归档</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </FilterBarItem>
        <FilterBarItem label="负责人" htmlFor="filter-owner">
          <Input
            id="filter-owner"
            value={owner}
            onChange={(event) => setOwner(event.target.value)}
            placeholder="输入负责人"
          />
        </FilterBarItem>
        <FilterBarItem label="创建时间" htmlFor="filter-range" colSpan={2}>
          <DateRangePicker
            id="filter-range"
            value={range}
            onChange={setRange}
            presets={DEFAULT_DATE_RANGE_PRESETS}
          />
        </FilterBarItem>
      </FilterBar>
      <p className="text-xs text-muted-foreground">{result}</p>
    </div>
  )
}

const EXAMPLES: Record<ComponentId, () => ReactNode> = {
  input: InputExample,
  textarea: TextareaExample,
  select: SelectExample,
  'multi-select': MultiSelectExample,
  'date-picker': DatePickerExample,
  'tag-input': TagInputExample,
  'number-input': NumberInputExample,
  'counted-input': CountedInputExample,
  'counted-textarea': CountedTextareaExample,
  'input-count': InputCountExample,
  table: TableExample,
  'desc-list': DescListExample,
  'copyable-text': CopyableTextExample,
  'money-text': MoneyTextExample,
  'time-text': TimeTextExample,
  timeline: TimelineExample,
  'image-viewer': ImageViewerExample,
  'metric-card': MetricCardExample,
  steps: StepsExample,
  pagination: PaginationExample,
  'status-tag': StatusTagExample,
  'empty-state': EmptyStateExample,
  'result-card': ResultCardExample,
  'confirm-dialog': ConfirmDialogExample,
  'page-header': PageHeaderExample,
  'filter-bar': FilterBarExample,
  'data-table': DataTableExample,
}

export function ComponentExample({ name }: { name: ComponentId }) {
  const Example = EXAMPLES[name]
  return <Example />
}
