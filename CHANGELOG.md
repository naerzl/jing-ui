# 变更记录

## 0.6.0

- **新增 4 个高级交互组件**：`file-upload`（拖拽上传队列、类型/大小校验、进度与失败重试）、`bubble-popover`（带箭头与语义状态色的气泡弹窗）、`command-palette`（分组搜索与键盘导航命令面板）以及业务块 `ai-chat`（AI 对话面板：消息流、思考/流式/错误状态、快捷提问、复制重试与输入/停止控制）。
- **宿主驱动的受控数据流**：`file-upload` 通过 `upload(file, { onProgress, signal })` 注入上传实现，`ai-chat` 完全由 `messages` 与 `loading` 驱动，`command-palette` 只暴露受控 `open` / `query` 而不安装全局快捷键；组件不耦合请求、模型 SDK 或路由。
- **轻依赖组合与语义令牌一致**：`bubble-popover` 组合官方 `popover` 并显式声明 `@radix-ui/react-popover`（箭头与关闭控件），`command-palette` 组合官方 `dialog`，新分发项之间互不依赖；`file-upload` 与 `bubble-popover` 通过独立 CSS 读取 `--success`、`--warning`、`--info` 与 `--destructive` 语义令牌并内置回退色。
- **文档与示例补齐**：为 4 个新组件补齐独立安装命令、可交互示例、完整 Props 表、键盘/输入法与无障碍说明，新增「高级交互」组件分类；同步更新组件目录、`llms.txt`、来源项目盘点、架构与主题文档、页面组合实践与演示站示例。
- **校验覆盖**：新增 4 组 Vitest + Testing Library 交互单测（共 17 条用例），并将新组件纳入 `pnpm registry:smoke` 临时宿主安装、TypeScript 与 Tailwind CSS 4 样式编译校验。

## 0.5.0

- **新增 6 个通用基础组件**：`tag-input`（标签输入）、`number-input`（数字步进输入）、`timeline`（时间线）、`image-viewer`（多图缩略网格与全屏查看器）、`metric-card`（指标与趋势卡片）、`confirm-dialog`（受控确认对话框与异步加载态）。
- **轻依赖组合与语义令牌一致**：`image-viewer` 组合官方 `dialog`、`confirm-dialog` 组合官方 `alert-dialog`，新分发项之间互不依赖；`timeline` 与 `metric-card` 通过独立 CSS 读取 `--success`、`--warning`、`--info`、`--neutral` 与 `--destructive` 语义令牌并内置回退色。
- **文档与示例补齐**：为 6 个新组件补齐独立安装命令、交互示例与完整 Props 表（键盘与无障碍说明已在后续文档补齐中统一补全）；同步更新组件目录、`llms.txt`、来源项目盘点、架构与主题文档、页面组合实践及演示站示例。
- **校验覆盖**：新增 6 组 Vitest + Testing Library 交互单测，并将新组件纳入 `pnpm registry:smoke` 临时宿主安装与 Tailwind CSS 4 样式编译校验。

## 0.4.0

- **Tailwind CSS 4.3.5 基线升级**：根工作区与演示站切换为 `@tailwindcss/vite` 与 `tw-animate-css` CSS-first 配置，移除 `tailwind.config.ts`、`postcss.config.js` 与 `autoprefixer`；独立文档站 `docs-site` 的 Tailwind CSS 与 PostCSS 插件同步升级至 `4.3.5`。
- **完整 CSS 颜色语义令牌契约（ADR-0006）**：语义令牌从裸 HSL 通道值升级为完整 CSS 颜色值，在 `@theme inline` 中直接映射 `var(--token)`；`status-tag` 与 `result-card` 改用 `var(--token, hsl(...))` 与 `color-mix`，原生兼容宿主项目的 `oklch`、`hsl`、`rgb`、`#hex` 等任意颜色空间。
- **Tailwind 4 语法与视觉一致性校准**：预重构 `input-count` 以同时识别前缀 `!` 与 Tailwind 4 后缀 `!` 重要修饰符；适配官方原语裸 CSS 变量方括号语法；保留 React 18 `forwardRef` 结构；校准阴影、圆角与焦点轮廓阶梯以维持既有视觉与交互一致性。
- **真实 Tailwind 4 安装冒烟校验**：升级 `pnpm registry:smoke` 临时宿主项目至 Tailwind CSS 4 + `tw-animate-css` + Vite，并新增样式编译检查，确保无 JS 配置的宿主项目安装分发项后类型检查与 CSS 构建双双通过。
- **兼容说明**：主分支单轨演进为 Tailwind CSS 4 基线；旧版 Tailwind 3 宿主项目请通过 `#v0.3.0` 发布标签锁定。

## 0.3.0

- **设计系统升级（Precision Workbench）**：重构演示站与文档站的冷中性色板、8px 圆角、制图网格舞台、等宽数字对齐（`tabular-nums`）与深色模式对比度。
- **文档启动页与使用文档补齐**：新增真实可交互「订单工作台」预览、多包管理器 + 版本锁定 `InstallCommand` 组件、快速开始指南、页面组合实践、`llms.txt` AI 索引以及全部组件完整 Props 表。
- 新增 4 个中后台闭环分发项：`copyable-text`（无依赖复制反馈与脱敏分离）、`date-picker`（组合官方 `calendar` 的单日与范围选择及预设）、`page-header`（无路由依赖页头业务块）、`filter-bar`（组合式表单筛选栏与自动折叠）。
- 沉淀领域术语 [GLOSSARY.md](./GLOSSARY.md) 与 5 份架构决策记录（`docs/adr/0001`～`0005`），明确 4 层组件模型与公开 API 解耦原则。
- 收敛重叠组件与目录治理：为 `input`、`textarea`、`select`、`table` 增加「覆写官方原语」徽标与文档提示；将 `counted-input`、`counted-textarea` 标记为废弃项并从公开目录/侧栏移出（保留直链与 `registry.json`）；将 `input-count` 降为内部辅助项。
- 引入 Vitest + Testing Library 核心交互单测（已接入 `pnpm check` 与 GitHub Actions），并新增独立的 `pnpm registry:smoke` 临时宿主安装冒烟脚本。

## 0.2.3

- 文档站改用 Fumadocs（Next.js 16 + fumadocs 16）实现，独立为 `docs-site` 子应用，提供侧栏、页面目录、静态搜索、代码块复制与明暗模式。
- 文档源文件从 `docs/` 迁至 `docs-site/content/docs/`，转为带 frontmatter 的 MDX，并用 `meta.json` 组织侧栏顺序；演示站的文档入口改为链接到新站点。
- GitHub Pages 构建改为 `pnpm build:pages`：先构建演示站，再导出文档站，最后合并到 `dist/docs`。
- 重新设计文档导航、阅读布局和组件目录，17 个组件文档均接入可交互预览、代码页签、主题色同步、预览宽度与重置。
- 演示站与文档预览共用示例，旧文档链接自动跳转至新站点。
- DataTable 的分页页脚支持换行，改善窄屏显示。

## 0.2.2

- 分页器显式声明官方 Button 所需的 `class-variance-authority`，确保从全新 shadcn 项目安装 DataTable 时可直接通过 TypeScript 检查。

## 0.2.1

- 将 registry 内部自有依赖固定到同一发布标签。安装带版本号的业务组件时，Table、Pagination、Select 等自有依赖不会意外跟随默认分支变化。

## 0.2.0

- 从来源项目迁入 `Input`、`Textarea`、可清空 `Select`、`Pagination`、`Table`、`DescList`、`MoneyText`、`TimeText`、`ResultCard` 和业务组件 `DataTable`，并提供 `InputCount` 辅助项。
- 为新增条目补齐独立安装、依赖声明、文档和交互演示；组件数量从 6 增至 17 个 registry 条目。
- 保留迁入组件的主要 Props 和交互，将原项目颜色类适配为 shadcn 语义令牌。`MoneyText` 分转元改用字符串运算，`DataTable` 无分页回调时禁用分页。

## 0.1.0

- 建立 GitHub shadcn registry、Vite + MDX 文档演示站、4 套主题色与明暗模式。
- 发布 6 个通用交互的新实现：`counted-input`、`counted-textarea`、`multi-select`、`steps`、`status-tag`、`empty-state`。
