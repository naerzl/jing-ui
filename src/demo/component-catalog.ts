import packageJson from '../../package.json'

export const LIBRARY_VERSION = packageJson.version

export type ComponentTier = 'override' | 'ui' | 'business' | 'helper'

export type ComponentDeprecatedInfo = {
  readonly replacement: ComponentId
  readonly reason: string
}

export type ComponentCatalogEntry = {
  readonly title: string
  readonly category: string
  readonly tier: ComponentTier
  readonly description: string
  readonly height: number
  readonly code: string
  readonly deprecated?: ComponentDeprecatedInfo
}

const RAW_COMPONENT_CATALOG = {
  input: {
    title: 'Input',
    category: '表单输入',
    tier: 'override',
    description: '在同一个输入框里处理单位、字数和数值输入。',
    height: 270,
    code: `import { Input } from '@/components/ui/input'

<Input defaultValue="Jing UI" showCount maxLength={24} unit="字" />
<Input type="number" min={0} unit="个" placeholder="输入非负数量" />`,
  },
  textarea: {
    title: 'Textarea',
    category: '表单输入',
    tier: 'override',
    description: '给长文本一个清楚的输入边界。',
    height: 260,
    code: `import { Textarea } from '@/components/ui/textarea'

<Textarea
  defaultValue="让组件随着你的项目一起演化。"
  showCount
  maxLength={120}
  aria-label="组件说明"
/>`,
  },
  select: {
    title: 'Select',
    category: '表单输入',
    tier: 'override',
    description: '支持清空与键盘操作的组合式选择器。',
    height: 260,
    code: `const [value, setValue] = useState('dev')

<Select allowClear value={value} onValueChange={setValue}>
  <SelectTrigger aria-label="运行环境">
    <SelectValue placeholder="选择运行环境" />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectItem value="dev">开发环境</SelectItem>
      <SelectItem value="test">测试环境</SelectItem>
      <SelectItem value="prod">生产环境</SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>`,
  },
  'multi-select': {
    title: 'Multi Select',
    category: '表单输入',
    tier: 'ui',
    description: '搜索选项、批量选择，再带走你的结果。',
    height: 290,
    code: `const [selected, setSelected] = useState(['react', 'typescript'])

<MultiSelect
  aria-label="技术栈"
  placeholder="选择技术栈"
  options={[
    { label: 'React', value: 'react' },
    { label: 'TypeScript', value: 'typescript' },
    { label: 'Tailwind CSS', value: 'tailwind' },
    { label: 'Radix UI', value: 'radix' },
  ]}
  value={selected}
  onValueChange={setSelected}
/>`,
  },
  'date-picker': {
    title: 'Date Picker',
    category: '表单输入',
    tier: 'ui',
    description: '基于官方 Calendar 的单日与范围日期选择器，支持快捷预设。',
    height: 330,
    code: `import {
  DatePicker,
  DateRangePicker,
  DEFAULT_DATE_RANGE_PRESETS,
} from '@/components/ui/date-picker'

<DatePicker value={date} onChange={setDate} />
  <DateRangePicker
    value={range}
    onChange={setRange}
    presets={DEFAULT_DATE_RANGE_PRESETS}
  />`,
  },
  'tag-input': {
    title: 'Tag Input',
    category: '表单输入',
    tier: 'ui',
    description: '用回车或逗号收集自由输入的标签，支持去重、数量上限与删除。',
    height: 300,
    code: `import { useState } from 'react'
import { TagInput } from '@/components/ui/tag-input'

const [tags, setTags] = useState(['React', 'TypeScript'])

<TagInput
  aria-label="技术栈"
  value={tags}
  onChange={setTags}
  maxTags={6}
  maxTagLength={16}
  placeholder="输入后按回车或逗号添加"
/>`,
  },
  'number-input': {
    title: 'Number Input',
    category: '表单输入',
    tier: 'ui',
    description: '带步进按钮、范围约束与小数精度控制的数字输入。',
    height: 280,
    code: `import { useState } from 'react'
import { NumberInput } from '@/components/ui/number-input'

const [threshold, setThreshold] = useState<number | null>(12)

<NumberInput
  aria-label="告警阈值"
  value={threshold}
  onChange={setThreshold}
  min={0}
  max={100}
  step={5}
  placeholder="输入阈值"
/>`,
  },
  'counted-input': {
    title: 'Counted Input',
    category: '表单输入',
    tier: 'ui',
    description: '已废弃：请改用覆写原语 Input 的 showCount 与 unit 属性。',
    height: 250,
    deprecated: {
      replacement: 'input',
      reason: '覆写原语 Input 采用 flex 容器布局，避免了固定内边距遮挡长文本。',
    },
    code: `import { CountedInput } from '@/components/ui/counted-input'

<CountedInput
  defaultValue="Jing UI"
  maxLength={24}
  unit="字"
  aria-label="组件名称"
/>`,
  },
  'counted-textarea': {
    title: 'Counted Textarea',
    category: '表单输入',
    tier: 'ui',
    description: '已废弃：请改用覆写原语 Textarea 的 showCount 属性。',
    height: 260,
    deprecated: {
      replacement: 'textarea',
      reason: '功能与覆写原语 Textarea 重叠，建议统一使用 Textarea。',
    },
    code: `import { CountedTextarea } from '@/components/ui/counted-textarea'

<CountedTextarea
  defaultValue="把设计想法写下来。"
  maxLength={120}
  aria-label="设计说明"
/>`,
  },
  'input-count': {
    title: 'Input Count',
    category: '表单输入',
    tier: 'helper',
    description: 'Input 与 Textarea 共同使用的内部计数辅助项。',
    height: 220,
    code: `<InputCount length={7} maxLength={24} layout="inline" />`,
  },
  table: {
    title: 'Table',
    category: '数据展示',
    tier: 'override',
    description: '清晰呈现行列，也为组合表格保留扩展空间。',
    height: 300,
    code: `<Table aria-label="组件列表">
  <TableHeader>
    <TableRow><TableHead>组件</TableHead><TableHead>分类</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableCell>Input</TableCell><TableCell>表单输入</TableCell></TableRow>
    <TableRow><TableCell>Data Table</TableCell><TableCell>业务块</TableCell></TableRow>
  </TableBody>
</Table>`,
  },
  'desc-list': {
    title: 'Desc List',
    category: '数据展示',
    tier: 'ui',
    description: '让详情字段、说明与状态各得其所。',
    height: 300,
    code: `<DescList
  column={2}
  bordered
  items={[
    { label: '项目名称', value: 'Jing UI' },
    { label: '当前版本', value: '${packageJson.version}' },
    { label: '分发方式', value: 'GitHub shadcn registry', span: 2 },
  ]}
/>`,
  },
  'copyable-text': {
    title: 'Copyable Text',
    category: '数据展示',
    tier: 'ui',
    description: '内置无依赖反馈的可复制文本，支持脱敏展示与原文复制分离。',
    height: 260,
    code: `import { CopyableText } from '@/components/ui/copyable-text'

<CopyableText copyText="ord_20261229_98412" showCopiedLabel>
  ord_20261229_98412
</CopyableText>
<CopyableText copyText="13812348899">138****8899</CopyableText>`,
  },
  'money-text': {
    title: 'Money Text',
    category: '数据展示',
    tier: 'ui',
    description: '保留大数精度的金额、千分位与分转元展示。',
    height: 250,
    code: `<MoneyText value="12345678901234567890" fromCents />
<MoneyText value="2680.5" currency="¥" />`,
  },
  'time-text': {
    title: 'Time Text',
    category: '数据展示',
    tier: 'ui',
    description: '在绝对时间、相对时间和空值间保持一致。',
    height: 250,
    code: `<TimeText value={new Date(Date.now() - 3600000)} mode="relative" />
<TimeText value={new Date(Date.now() - 3600000)} mode="both" />
<TimeText value={null} fallback="尚未更新" />`,
  },
  timeline: {
    title: 'Timeline',
    category: '数据展示',
    tier: 'ui',
    description: '按时间顺序展示操作、审批与状态流转记录。',
    height: 330,
    code: `import { Timeline } from '@/components/ui/timeline'

<Timeline
  items={[
    { title: '提交申请', description: '张三提交了差旅报销', time: '09:30', tone: 'primary' },
    { title: '财务复核', time: '10:15', tone: 'warning' },
    { title: '审批通过', time: '11:02', tone: 'success' },
  ]}
/>`,
  },
  'image-viewer': {
    title: 'Image Viewer',
    category: '数据展示',
    tier: 'ui',
    description: '缩略图网格与全屏查看器，支持缩放、旋转、重置与键盘切换。',
    height: 320,
    code: `import { ImageViewer } from '@/components/ui/image-viewer'

<ImageViewer
  columns={3}
  images={[
    { src: '/images/product-1.jpg', alt: '产品正面', title: '正面' },
    { src: '/images/product-2.jpg', alt: '细节特写', title: '细节' },
    { src: '/images/product-3.jpg', alt: '包装展示', title: '包装' },
  ]}
/>`,
  },
  'metric-card': {
    title: 'Metric Card',
    category: '数据展示',
    tier: 'ui',
    description: '展示核心指标、趋势变化、加载态与补充说明。',
    height: 380,
    code: `import { MetricCard } from '@/components/ui/metric-card'

<MetricCard
  title="月度营收"
  prefix="¥"
  value="268,400"
  description="已扣除退款金额"
  trend={{ value: '12.5%', direction: 'up', label: '较上月' }}
/>
<MetricCard
  title="订单退款率"
  value="1.8%"
  trend={{ value: '0.6%', direction: 'down', tone: 'positive', label: '较上周' }}
/>`,
  },
  steps: {
    title: 'Steps',
    category: '导航流程',
    tier: 'ui',
    description: '让多步流程中的当前位置一目了然。',
    height: 290,
    code: `const [current, setCurrent] = useState(1)

<Steps
  current={current}
  variant="cards"
  items={[
    { title: '选择组件', description: '查看用法与依赖' },
    { title: '安装源码', description: '加入你的项目' },
    { title: '定制主题', description: '对齐设计令牌' },
  ]}
/>`,
  },
  pagination: {
    title: 'Pagination',
    category: '导航流程',
    tier: 'ui',
    description: '页码、每页条数与不确定总数的翻页控制。',
    height: 230,
    code: `<Pagination
  page={page}
  pageSize={pageSize}
  total={124}
  onChange={(nextPage, nextSize) => {
    setPage(nextPage)
    setPageSize(nextSize)
  }}
/>`,
  },
  'status-tag': {
    title: 'Status Tag',
    category: '状态反馈',
    tier: 'ui',
    description: '用明确的文案与语义颜色表达状态。',
    height: 260,
    code: `<StatusTag tone="success">已完成</StatusTag>
<StatusTag tone="warning">待处理</StatusTag>
<StatusTag tone="danger">已失败</StatusTag>
<StatusTag tone="info">运行中</StatusTag>
<StatusTag tone="primary" variant="outline">已发布</StatusTag>`,
  },
  'empty-state': {
    title: 'Empty State',
    category: '状态反馈',
    tier: 'ui',
    description: '解释当前的空白，并给出可执行的下一步。',
    height: 340,
    code: `<EmptyState
  title="还没有项目"
  description="创建第一个项目，开始整理你的组件。"
  action={<Button onClick={onCreate}>创建项目</Button>}
/>`,
  },
  'result-card': {
    title: 'Result Card',
    category: '状态反馈',
    tier: 'ui',
    description: '为操作结果提供完整的图标、说明与后续操作。',
    height: 360,
    code: `<ResultCard
  variant="success"
  title="项目创建完成"
  description="现在可以开始添加你的组件。"
/>`,
  },
  'confirm-dialog': {
    title: 'Confirm Dialog',
    category: '状态反馈',
    tier: 'ui',
    description: '受控确认对话框，内置危险操作样式与异步提交加载态。',
    height: 250,
    code: `import { useState } from 'react'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'

const [open, setOpen] = useState(false)

<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  title="删除所选记录？"
  description="删除后将无法恢复，请确认是否继续。"
  tone="danger"
  labels={{ confirm: '确认删除' }}
  onConfirm={async () => {
    await deleteRecords()
  }}
/>`,
  },
  'page-header': {
    title: 'Page Header',
    category: '业务块',
    tier: 'business',
    description: '无路由依赖的列表页与详情页页头，统一标题、返回与操作区布局。',
    height: 280,
    code: `import { PageHeader } from '@/components/business/page-header'

<PageHeader
  title="订单详情"
  description="查看结算信息、状态变更与操作记录。"
  badge={<StatusTag tone="success">已完成</StatusTag>}
  onBack={() => history.back()}
  actions={<Button>导出账单</Button>}
/>`,
  },
  'filter-bar': {
    title: 'Filter Bar',
    category: '业务块',
    tier: 'business',
    description: '组合式筛选栏容器，内置回车查询、响应式栅格与自动折叠展开。',
    height: 300,
    code: `import { FilterBar, FilterBarItem } from '@/components/business/filter-bar'

<FilterBar
  columns={3}
  visibleCount={2}
  onSubmit={handleSearch}
  onReset={handleReset}
>
  <FilterBarItem label="关键词" htmlFor="keyword">
    <Input id="keyword" value={keyword} onChange={...} />
  </FilterBarItem>
  <FilterBarItem label="状态" htmlFor="status">
    <Select value={status} onValueChange={setStatus}>...</Select>
  </FilterBarItem>
</FilterBar>`,
  },
  'data-table': {
    title: 'Data Table',
    category: '业务块',
    tier: 'business',
    description: '将排序、行选择、分页与列表状态组合成可用的业务表格。',
    height: 450,
    code: `const columns: ColumnDef<Row>[] = [
  { key: 'name', title: '组件名称', dataIndex: 'name', sorter: true },
  { key: 'category', title: '分类', dataIndex: 'category' },
  { key: 'status', title: '状态', dataIndex: 'status' },
]

<DataTable
  columns={columns}
  data={rows}
  rowKey="id"
  selection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
  pagination={{ page, pageSize, total, onChange: onPageChange }}
/>`,
  },
  'file-upload': {
    title: 'File Upload',
    category: '高级交互',
    tier: 'ui',
    description:
      '拖拽或点击上传文件，内置类型与大小校验、进度反馈、失败重试与单文件替换。',
    height: 480,
    code: `import { useState } from 'react'
import { FileUpload } from '@/components/ui/file-upload'

const [files, setFiles] = useState([])

<FileUpload
  multiple
  accept=".pdf,.png,.jpg"
  maxSize={10 * 1024 * 1024}
  maxFiles={5}
  upload={async (file, { onProgress, signal }) => {
    await uploadFile(file, { onProgress, signal })
  }}
  onFilesChange={setFiles}
/>`,
  },
  'bubble-popover': {
    title: 'Bubble Popover',
    category: '高级交互',
    tier: 'ui',
    description: '带指向箭头的气泡弹窗，适合引导说明、字段解释与轻量确认。',
    height: 300,
    code: `import { Lightbulb } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BubblePopover } from '@/components/ui/bubble-popover'

<BubblePopover
  trigger={<Button variant="outline">查看计费说明</Button>}
  title="计费口径"
  description="按自然月结算，退款会冲减当月费用。"
  tone="info"
  icon={<Lightbulb />}
  actions={<Button size="sm">知道了</Button>}
/>`,
  },
  'command-palette': {
    title: 'Command Palette',
    category: '高级交互',
    tier: 'ui',
    description:
      '支持分组、关键词搜索、禁用项与键盘导航的命令面板，可绑定 ⌘K 快捷唤起。',
    height: 300,
    code: `import { useState } from 'react'
import { CommandPalette } from '@/components/ui/command-palette'

const [open, setOpen] = useState(false)

<>
  <Button onClick={() => setOpen(true)}>打开命令面板</Button>
  <CommandPalette
    open={open}
    onOpenChange={setOpen}
    shortcut="⌘K"
    items={[
      { id: 'new-order', label: '新建订单', group: '订单', onSelect: createOrder },
      { id: 'export', label: '导出账单', group: '订单', keywords: ['excel'], onSelect: exportBills },
      { id: 'settings', label: '打开设置', group: '系统', onSelect: openSettings },
    ]}
  />
</>`,
  },
  'ai-chat': {
    title: 'AI Chat',
    category: '高级交互',
    tier: 'business',
    description:
      'AI 对话面板：消息流、思考与流式状态、快捷提问、复制重试与输入/停止控制。',
    height: 640,
    code: `import { useState } from 'react'
import { AIChat, type AIChatMessage } from '@/components/business/ai-chat'

const [messages, setMessages] = useState<AIChatMessage[]>([])
const [loading, setLoading] = useState(false)

<AIChat
  className="h-[560px]"
  messages={messages}
  loading={loading}
  suggestions={['总结本周工单', '查询订单状态', '分析退款原因']}
  onSubmit={(text) => {
    setLoading(true)
    // 调用你的流式接口，持续追加 assistant 消息的 content 与 status
  }}
  onStop={() => setLoading(false)}
  onRegenerate={(message) => regenerate(message)}
/>`,
  },
} as const

export type ComponentId = keyof typeof RAW_COMPONENT_CATALOG

export const COMPONENT_CATALOG: Record<ComponentId, ComponentCatalogEntry> =
  RAW_COMPONENT_CATALOG

export const COMPONENT_IDS = Object.keys(COMPONENT_CATALOG) as ComponentId[]

export const PUBLIC_COMPONENT_IDS = COMPONENT_IDS.filter((id) => {
  const entry = COMPONENT_CATALOG[id]
  return entry.tier !== 'helper' && !entry.deprecated
})

export function isComponentId(value: string | null): value is ComponentId {
  return value !== null && Object.hasOwn(COMPONENT_CATALOG, value)
}
