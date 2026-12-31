# 全局命令式 Toast 采用可注入适配器

状态：已接受（设计）；`v0.7.0` 仅记录决策，不实现组件、不新增分发项，实现排期见文末。

面向中文 B 端中后台的高频操作反馈，Jing UI 决定为全局命令式 Toast 提供**只定义契约的可注入适配器**：不内置 Toast 渲染、样式、动画与全局挂载逻辑，不绑定 Sonner、Radix Toast 或 shadcn `sonner` 等具体实现，由**宿主项目**提供实际渲染与挂载。反馈的视觉、层级、动画、无障碍播报、主题令牌与业务文案继续由宿主统一管理，避免与宿主既有反馈体系并存冲突，也符合源码分发的轻依赖边界。

## 建议接口形态

后续迭代建议以独立分发项 `toast-adapter` 提供最小契约，包含类型、Provider 与 Hook，不导出任何渲染组件或 CSS：

```ts
import type { ReactNode } from 'react'

export type ToastKind = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface ToastAction {
  label: ReactNode
  onClick: () => void
  altText?: string
}

export interface ToastOptions {
  title?: ReactNode
  description?: ReactNode
  duration?: number
  action?: ToastAction
  dismissible?: boolean
}

export interface ToastAdapter {
  show(kind: ToastKind, options: ToastOptions): string | undefined
  dismiss?(id?: string): void
}

export function ToastProvider(props: {
  adapter: ToastAdapter
  children: ReactNode
}): ReactNode

export function useToast(): ToastAdapter
```

- `ToastProvider` 仅通过 React Context 下发宿主传入的 `adapter`，不渲染 DOM、不创建 Portal、不挂载容器、不引入样式表。
- `useToast()` 在未提供 Provider 时抛出明确错误，采用失败即暴露的约定，不维护隐式全局单例；非 React 模块直接使用宿主自己的适配器实例。
- **宿主项目**可用 Sonner、Radix Toast、shadcn `sonner` 或自研实现适配 `ToastAdapter`；具体方法命名（`show(kind, options)` 或 `success(...)` 便捷方法）可在实现评审时调整，但「仅契约、由宿主实现」的边界不变。

## 边界

- Jing UI 只拥有类型、Provider 与 Hook；Toast 的 DOM、定位、堆叠、z-index、动画、默认时长、ARIA live region、图标、**语义令牌**与中文文案策略全部由**宿主项目**决定。
- 现有核心组件保持内联反馈或显式回调（如 `copyable-text` 的 `onCopy`、`confirm-dialog` 的失败处理、`file-upload` 的 `onReject` / `onFilesChange`），不强制消费 `useToast()`；未来组件如需要 Toast 反馈，必须允许宿主不接入或显式注入适配器，不因缺少 Toast 而丢失关键状态。
- 不提供异步请求封装、上传队列、流式状态管理或业务文案；这些仍归**宿主项目**负责。
- 不设立全局单例模块或隐式挂载副作用，避免 SSR、单元测试与多实例页面互相污染。

## Considered Options

- **内置 Toast 渲染并打包 Sonner 或 Radix Toast**：会把渲染库、样式与全局挂载约定强加给**宿主项目**，与宿主已有 Toast 体系冲突，并显著增加依赖与版本同步成本。
- **直接复制并发布官方 `sonner` 等原语**：官方原语已可由宿主自行安装并定制；Jing UI 再发布一份渲染实现会制造第二套视觉与挂载规则，适配器契约已足够让宿主选择该实现。
- **只写文档约定，不提供类型与 Provider**：组件与宿主之间缺少类型约束，容易在多团队接入时漂移，也无法统一错误边界。
- **提供全局 `toast()` 单例**：隐式依赖全局状态与自动挂载，SSR 与测试环境容易泄漏状态，也削弱宿主替换实现的能力。

## Consequences

- `v0.7.0` 只记录本 ADR，不改组件代码、`registry.json`、依赖或组件文档页。
- 后续**宿主项目**可以在不改组件调用点的情况下替换 Toast 渲染实现；Jing UI 不承担 Toast 视觉与挂载维护。
- 下一迭代（`v0.8.0` 候选）实现计划与验收标准：
  1. 新增 `toast-adapter` 分发项，归类为**通用组件**（无视觉渲染），只包含类型、`ToastProvider` 与 `useToast`；`registryDependencies` 仅保留必要项（如无需要则不声明），`dependencies` 不包含任何 Toast 渲染库。
  2. 文档页说明宿主提供适配器的步骤，并给出 Sonner 接入示例（Sonner 由宿主自行安装）；演示站使用本地 mock adapter 展示调用与消息列表，不把渲染库带入分发项。
  3. 单测覆盖：缺少 Provider 时 `useToast()` 抛错；自定义 adapter 收到 `kind`、`options` 与 `action`；`ToastProvider` 不产生额外 DOM；实现不 import 渲染器包。
  4. 验收标准：`pnpm check`、`pnpm registry:validate`、`pnpm registry:smoke` 通过；现有组件公开 API 不变；文档明确「无内置渲染、无全局挂载、无默认渲染库」边界。
