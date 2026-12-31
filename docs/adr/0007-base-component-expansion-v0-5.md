# v0.5.0 通用基础组件扩展采用轻依赖组合策略

面向 B 端中后台的高频缺口，`v0.5.0` 新增 `tag-input`、`number-input`、`timeline`、`image-viewer`、`metric-card` 与 `confirm-dialog` 六个**通用组件**。新组件之间互不依赖，只通过 `utils`、官方 `dialog` / `alert-dialog` 原语与 `lucide-react` 组合实现；`timeline` 与 `metric-card` 延续 `status-tag` / `result-card` 的独立样式表与**语义令牌**回退约定；`confirm-dialog` 采用受控 `open` / `onOpenChange` 加 Promise `onConfirm` 的显式接口，不引入全局命令式 Modal / Toast 挂载。

## Considered Options

- **继续扩展现有业务块并内置数据请求与反馈桥接**：会破坏源码组件不耦合 API、路由与权限的边界，并强制宿主项目接受特定的 Toast / Modal 约定。
- **让新组件共享内部样式或工具分发项**：会提高安装耦合与版本同步成本；每个组件只声明自身需要的官方原语与 npm 依赖，更符合按需安装。
- **自研图片查看器弹窗或确认对话框**：会重复实现焦点管理、滚动锁定与无障碍语义，无法复用官方原语并增加后续维护成本。

## Consequences

- 新分发项的 `registryDependencies` 只包含 `utils` 与必要的官方原语（`dialog`、`alert-dialog`），不新增 Jing UI 内部依赖。
- 状态色继续以完整 CSS 颜色值消费，`timeline.css` 与 `metric-card.css` 通过 `var(--token, hsl(...))` 与 `color-mix` 兼容宿主任意颜色空间。
- 全局命令式 Toast / Modal 适配器不在本次范围内；后续若引入需单独设计可注入接口并记录 ADR。
