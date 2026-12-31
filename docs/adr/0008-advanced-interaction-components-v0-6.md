# v0.6.0 高级交互组件采用宿主驱动的受控数据流

面向 B 端高频「高级交互」缺口，`v0.6.0` 新增 4 个分发项：`file-upload`、`bubble-popover`、`command-palette`（**通用组件**）与 `ai-chat`（**业务块**），并在目录中新增「高级交互」分类。新组件继续遵守轻依赖组合与公开 API 解耦原则：上传请求、AI 流式消息与全局快捷键均由宿主通过回调或受控状态接入，组件本身不发起网络请求、不监听全局键盘事件、不耦合模型 SDK。

## Considered Options

- **使用原生 Popover API 与 CSS Anchor Positioning 重写气泡弹窗**：与仓库既有的 Radix 版 shadcn 原语基线分叉，且 Anchor Positioning 在 Firefox 等浏览器尚未基线可用，需要额外 polyfill 与降级分支；继续组合官方 `popover`（Floating UI）即可获得视口翻转、焦点管理与箭头定位。
- **在组件内封装上传客户端、SSE/WebSocket 流式请求与全局 ⌘K 监听**：会迫使宿主接受特定接口形态，容易与既有请求层、提示系统或快捷键体系冲突；改由 `upload(file, { onProgress, signal })`、受控 `messages` / `loading` 与受控 `open` 注入，源码安装后可直接替换实现。
- **为高级交互组件建立共享内部依赖项**：上传队列、气泡与对话面板彼此不依赖，共享内部项会提高安装耦合与版本同步成本；每个分发项只声明自身需要的官方原语与 npm 包。

## Consequences

- `file-upload` 只依赖 `utils` 与 `lucide-react`，上传失败重试、单文件替换与卸载/移除中止通过 `AbortSignal` 在组件内协调；`ai-chat` 作为业务块只依赖 `utils` 与 `lucide-react`，以 `messages`（含 `pending` / `streaming` / `done` / `error`）与 `loading` 表达完整会话状态。
- `bubble-popover` 在 `registryDependencies` 中声明官方 `popover`，并在 `dependencies` 中显式声明 `@radix-ui/react-popover@^1.1.17` 以使用其箭头与关闭控件；`command-palette` 组合官方 `dialog`，不安装全局快捷键监听，`⌘K` 由宿主绑定。
- `file-upload.css` 与 `bubble-popover.css` 继续以完整 CSS 颜色值消费 `--success`、`--warning`、`--info`、`--destructive` 与 `--primary` 语义令牌，并内置回退色；原生 `<progress>` 负责上传进度的可访问语义。
- 全局命令式 Toast 适配器、AI 消息 Markdown 渲染与上传服务实现均不进入本次范围，分别由宿主或后续独立 ADR 评估。

## 后续

- 全局命令式 Toast 适配器定案见 `docs/adr/0009-global-toast-adapter-injection.md`：仅提供可注入契约，不内置渲染，`v0.7.0` 不实现。
- AI 消息 Markdown、上传服务与流式状态的边界定案见 `docs/adr/0011-v0-7-deferred-items.md`：保持宿主渲染与宿主服务，不内置解析器或请求实现。
