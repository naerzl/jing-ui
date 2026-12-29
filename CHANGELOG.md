# 变更记录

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
