# v0.7.0 延后项定案：DateTimePicker、AI Markdown 与宿主服务边界

状态：已接受（范围与边界定案）；`v0.7.0` 不实现组件或新增依赖，`DateTimePicker` 列为 `v0.8.0` 候选，其余保持现有公开契约不变。

本 ADR 对 `v0.7.0` 路线图中延后或由宿主负责的三项内容给出最终边界，与 `docs/adr/0005-date-picker-calendar-and-date-fns-choice.md`、`docs/adr/0008-advanced-interaction-components-v0-6.md` 的既有决策保持一致，仅在各自文末补充后续引用。

## 决策明细

### `DateTimePicker`（`v0.8.0` 候选，独立分发项 `date-time-picker`）

- 沿用 `ADR-0005` 选型：基于官方 `calendar`（`react-day-picker`）与现有 `date-fns` 中文 locale 组合，不新增日期库（不引入 dayjs、luxon、date-fns-tz 等），也不修改 `date-picker` 的安装依赖与现有 `DatePicker` / `DateRangePicker` 行为。
- 新增独立分发项 `date-time-picker`（**通用组件**，安装到 `@ui/date-time-picker.tsx`）；目标迭代为 `v0.8.0` 候选任务，若排期不足可顺延，但本轮不再重复评估选型。
- API 边界（首版）：
  - 值类型沿用原生 `Date`（本地时区语义，不做时区换算），受控/非受控 `value` / `defaultValue` / `onChange?: (date: Date | undefined) => void` 与 `DatePicker` 一致；空值可用 `allowClear` 清空。
  - 在 Popover 内组合日历与时分秒控件：`showSeconds?: boolean`（默认 `false`，关闭时秒归一为 `0`）、`minuteStep?: 1 | 5 | 15 | 30`（默认 `1`）、`secondStep?: 1 | 5 | 15 | 30`（默认 `1`）、`formatStr?: string`（默认随精度为 `'yyyy-MM-dd HH:mm'` 或 `'yyyy-MM-dd HH:mm:ss'`）。
  - 保留 `placeholder`、`disabled`、`disabledDate`、`locale`（默认 `zhCN`）、`labels`、`align`、`className`、`id`、`aria-label`；日期与时间在同一 Popover 内编辑，触发器 `type="button"` 不隐式提交表单。
  - 首次选择日期时时间默认 `00:00:00`（可用 `defaultTime?: string` 指定初始时间）；修改时间时保留已选日期；首版不提供时间范围、时区换算或快捷预设，列为后续可选扩展。
- 验收标准：受控/非受控、清空、`showSeconds` / 步进、`disabledDate`、键盘与焦点管理、中文无障碍标签单测通过；不新增 npm 日期库依赖；独立文档页、示例与 `registry:smoke` 通过；现有 `date-picker` API 不变。

### AI 消息 Markdown 渲染（保持宿主渲染）

- `ai-chat` 保持 `AIChatMessage.content: ReactNode` 契约，由**宿主项目**决定使用何种 Markdown 解析器、清洗器与代码高亮方案并渲染为 `ReactNode`；`copyText` 继续作为非字符串内容的纯文本复制来源，现有字符串换行行为不变。
- 组件不内置 Markdown 解析器，不接受原始 HTML 字符串，也不通过 `dangerouslySetInnerHTML` 渲染模型输出。原因：Markdown 生态的解析器、插件、代码高亮与样式体积大且选型差异明显；LLM 输出属于不可信输入，内置解析必须承担清洗与 XSS 防护责任；流式输出中未闭合 Markdown 的容错与闪烁策略因解析器而异，应由宿主控制。
- 文档配方建议（由后续文档任务落地，不新增组件页或分发项）：在页面组合实践或独立文档页给出宿主接入示例，推荐 `react-markdown` + `rehype-sanitize`（关闭原始 HTML、链接加 `rel="noopener noreferrer"`），流式阶段仅渲染最后一条 `streaming` 消息并在 `done` / `error` 时稳定输出；代码块与引用样式使用宿主**语义令牌**；不新增 Jing UI 分发项或依赖。

### `file-upload` 上传服务与 `ai-chat` 流式状态（保持宿主负责）

- `file-upload` 只负责队列、校验、进度展示、重试与 `AbortSignal` 协调；上传请求、鉴权、签名、对象存储与错误码映射由**宿主项目**通过 `upload(file, { onProgress, signal })` 注入，组件不发起网络请求、不读取环境变量或上传配置。
- `ai-chat` 只负责受控渲染 `messages`（`pending` / `streaming` / `done` / `error`）与 `loading`；SSE / WebSocket / fetch 流读取、增量解析、重试、持久化、模型 SDK 选择与停止信号均由**宿主项目**负责。
- 不在组件内增加上传服务适配器或模型 SDK；后续文档任务可在页面组合实践补充「上传进度与中止」「流式状态迁移」接入配方（仅文档示例，不写组件页、不新增分发项）。

## Considered Options

- **DateTimePicker 引入 dayjs 或新日期库、或直接扩展现有 `date-picker`**：会打破 `ADR-0005` 的日期库边界与 `date-picker` 稳定 API；继续复用官方 `calendar` + 现有 `date-fns` 并以独立分发项承载时分秒更清晰。原生 `datetime-local` 在各浏览器样式、locale 与键盘行为不一致，无法复用日历交互，因此不采用。
- **在 `ai-chat` 内置 Markdown 解析器或单独发布 `ai-chat-markdown`**：会把解析器版本、代码高亮、清洗策略与 XSS 责任带进组件库，且不同宿主对 Markdown 特性需求差异大；保持 `ReactNode` 由宿主渲染并给出文档配方更稳妥。
- **在组件内封装上传客户端、SSE / WebSocket 流式请求或新增通用上传适配器**：会迫使**宿主项目**接受特定接口形态，容易与既有请求层、鉴权、状态管理与模型 SDK 冲突；继续使用 `upload` 回调与受控 `messages` / `loading`。

## Consequences

- `v0.7.0` 不改组件代码、依赖与 `registry.json`；现有 `date-picker`、`file-upload`、`ai-chat` 公开契约保持不变。
- `docs/adr/0005` 与 `docs/adr/0008` 文末补充本 ADR 的后续引用，不修改原决策正文。
- 下一迭代（`v0.8.0` 候选）任务：实现并发布 `date-time-picker`；补充 AI Markdown 渲染与上传/流式状态接入文档配方；不引入 Markdown 解析器、上传客户端或模型 SDK 依赖。
- 来源项目中的 `file-upload-field` 继续由通用组件 `file-upload` 覆盖，不单独发布；`source-inventory.mdx` 标注映射关系。
- 若 `DateTimePicker` 在 `v0.8.0` 顺延，本 ADR 选型仍有效，仅在宿主出现时间范围或时区需求时重新评估。
