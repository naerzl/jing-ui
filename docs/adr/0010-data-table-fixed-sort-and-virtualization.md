# DataTable 固定列/排序补齐与虚拟滚动边界

状态：已接受；`v0.7.0` 仅定案，不改组件代码。固定列与排序交互补齐排入下一迭代（`v0.8.0` 候选，见验收标准）；虚拟滚动不默认捆绑进 `data-table`，近期以文档配方与宿主集成为主。

`DataTable` 当前已支持基础固定列（`fixed: 'left' | 'right'`，按数值宽度累加偏移）、单列排序（`sorter`，受控 `sortState` / `onSortChange` 或内部排序）、行选择、分页与空/加载态。面向 `v0.7.0` 路线图待评估项，本 ADR 定案如下。

## 固定列与排序补齐（下一迭代实现）

### 已识别缺口

- 固定列偏移仅累加 `number` 或 `"Npx"` 宽度；`rem`、百分比或未声明宽度会导致粘性偏移错误。
- 选择列（`selection`）当前不参与固定列；左右固定列同时出现、动作列右侧固定、悬停/选中背景、多个固定列阴影叠加以及 `fillHeight` 表头粘性层级组合缺少系统覆盖。
- 排序只有单列 `asc → desc → 清除`，无初始默认排序、无自定义比较器；表头未输出 `aria-sort`，多列排序未定义。

### 范围

固定列：

- 保留现有 `ColumnDef.fixed?: 'left' | 'right'` 兼容接口；支持左、右固定列同时存在，支持选择列以 `selection.fixed?: 'left'` 显式固定（默认保持现状不固定，避免改变既有布局）。
- 固定偏移以实际渲染宽度为准：数值、`px`、`rem` 可直接计算，其余宽度在挂载与 ResizeObserver 变更时测量表头单元格宽度并重算；不要求**宿主项目**必须给出精确数值宽度。
- 仅在固定区边界列显示阴影（左侧最后一个固定列、右侧第一个固定列）；正确处理 `fillHeight` 粘性表头与固定列的 z-index、行 hover/selected 背景色。
- 文档补充固定列需配合 `scroll.x`、列宽与 `tableLayout` 的说明。

排序：

- 保留 `sortState` / `onSortChange` 受控与远程排序语义（提供 `onSortChange` 时不内部排序）；新增可选的初始值 `defaultSortState`，不直接修改传入的 `data`。
- `sorter` 扩展为 `boolean | ((leftRow: T, rightRow: T) => number)`，自定义比较器仅用于客户端排序；数值、数字字符串与中文 locale 默认比较规则保持兼容。
- 排序按钮继续支持 `asc → desc → 清除` 循环；表头 `th` 输出 `aria-sort="ascending" | "descending" | "none"`，排序按钮提供可读的无障碍名称，图标 `aria-hidden`。
- 多列排序不纳入本次下一迭代范围：单列排序与服务端排序已覆盖绝大多数 B 端列表场景，多列排序需要新的受控状态形态与交互约定，若出现明确需求再单独评估 ADR；**宿主项目**可先通过外部预排序数据与 `onSortChange` 自行实现。

### 验收标准

- 新增测试覆盖：左右固定列与选择列/操作列同时存在的偏移计算、字符串宽度测量、边界阴影与 z-index 类名；受控/非受控/远程排序、`defaultSortState`、自定义比较器、`asc → desc → 清除` 与 `aria-sort`。
- 现有 `DataTableProps` 保持向后兼容，不新增运行时依赖；`pnpm check`、`pnpm registry:validate`、`pnpm registry:smoke` 通过。
- `docs-site/content/docs/components/data-table.mdx` 更新 Props、固定列与排序说明；演示示例覆盖左右固定列与排序交互。

## 大数据量虚拟滚动

### 决策

`data-table` 核心保持轻依赖，不默认捆绑虚拟滚动，也不引入 `@tanstack/react-virtual`、`react-window` 或 `react-virtuoso`。推荐顺序为：

1. 首选服务端分页/游标分页与合理的 `pageSize`；`DataTable` 现有 `pagination`（含 `totalIsEstimate`、`hasNextPage`）已覆盖大多数 B 端大数据列表。
2. 对确需前端渲染大数组的场景，在下一迭代补充「大数据量表格」文档配方，由**宿主项目**自行安装并注入虚拟化实现；宿主负责滚动容器、行高策略、overscan 与数据切片。
3. 仅当出现多个真实**宿主项目**案例且文档配方无法满足时，再评估独立可选分发项（如 `virtual-data-table`）并补充实现 ADR；不把它并入 `data-table` 的默认依赖。

### 与 TanStack Virtual 的关系与取舍

- `@tanstack/react-virtual` 与 `DataTable` 已依赖的 `@tanstack/react-table` 同属 TanStack 体系，headless、支持动态行高测量与 overscan，适合作为可选配方或独立块的基础；但它是额外运行时依赖，且要求宿主提供滚动容器与行高测量，会与现有完整渲染的表体、固定列 sticky 偏移、粘性表头及行复用逻辑产生额外协调成本。
- 虚拟滚动还会带来全选仅覆盖已渲染行、浏览器查找/打印/复制不完整、行高测量抖动与滚动位置恢复等语义问题；在分页已能解决问题的场景不应默认引入。
- 因此近期选择「文档配方 + 宿主注入」而不是内置开关或隐藏依赖；独立可选块只作为后续候选，复用现有列配置语义与 `Table` **语义令牌**，不另建第二套表格模型。

### 后续动作与触发条件

- 下一迭代文档任务：补充大数据量表格配方（服务端分页优先，其次 TanStack Virtual 宿主集成示例），不新增分发项。
- 独立可选块触发条件：至少两个真实**宿主项目**需要客户端渲染超过约 1,000 行且现有分页不可接受，并确认行高策略（固定行高优先）与固定列兼容需求；立项时单独记录 ADR 与验收标准，且该块单独声明 `@tanstack/react-virtual` 依赖，不反向增加 `data-table` 依赖。

## Considered Options

- **继续只保留基础固定列与单列排序**：改动最小，但字符串宽度、选择列固定、无障碍排序等真实缺口会逼迫每个**宿主项目**重复 patch 安装后的源码。
- **把固定列/排序补齐与虚拟滚动一次性并入 `data-table`**：会使核心表格强制携带虚拟化依赖与滚动容器约束，违背轻依赖组合；且固定列、排序补齐本身是独立可验收的增量。
- **把虚拟滚动做成 `data-table` 的默认可选开关**：即使可选仍会增加内部适配分支与 API 表面积，还需要处理行高测量、全选语义与 sticky 偏移；先以文档配方验证需求更稳妥。
- **立刻新增独立虚拟表格块**：在需求未验证前增加分发项与维护成本；保留为触发条件满足后的评估项。

## Consequences

- `v0.7.0` 不修改 `data-table` 代码、`registry.json` 或依赖；现有固定列、排序、选择与分页行为保持不变。
- 下一迭代补齐固定列与排序交互，并把多列排序明确排除在范围外；需要时再单独评估。
- 虚拟滚动通过文档配方与**宿主项目**集成解决，核心 `data-table` 不增加依赖；独立可选块仅在满足触发条件后立项。
- `docs-site/content/docs/architecture.mdx` 的路线图表述已同步为本 ADR 口径。
