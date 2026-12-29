# 纯 GitHub 源码 Registry 与 React 18 / Tailwind 4 组件基线及语义令牌契约

Jing UI 继续仅通过 GitHub 源码 registry 分发组件，不发布 npm 组件包；组件源码单轨升级至 React 18 与 Tailwind CSS 4 基线（不维护 Tailwind 3/4 双轨，仍要求保持 React 19 写法兼容），动效依赖统一为 `tw-animate-css`。同时将**语义令牌**的 CSS 变量契约从裸 HSL 通道值升级为完整 CSS 颜色值（在 `@theme inline` 中直接映射 `var(--token)`，状态组件通过 `var(--token, hsl(...))` 与 `color-mix` 消费），以原生兼容标准 Tailwind 4 `shadcn init` **宿主项目**的 `oklch`、`hsl`、`rgb` 等任意颜色空间。文档站（`docs-site`）继续运行在独立的 Next.js 16 / React 19 / Tailwind 4 环境中，通过 iframe 与独立锁文件与组件基线隔离。

## Considered Options

- **继续维持 React 18 / Tailwind 3 单轨基线与裸 HSL 通道值（原 ADR-0001）**：我们此前采用此方案以服务早期 Tailwind 3 **宿主项目**，但在升级 Tailwind 4 后放弃；既有 Tailwind 3 **宿主项目**可通过 `#v0.3.0` 发布标签稳定锁定旧基线，无需在主分支承担双轨维护成本。
- **升级至 Tailwind 4 但保留裸 HSL 通道值**：虽可减少老样式表改动，但标准 Tailwind 4 `shadcn init` **宿主项目**默认在 `:root` 写入 `oklch(...)` 等完整颜色值，若 `status-tag` 与 `result-card` 继续包裹 `hsl(var(--primary))` 会产生非法 CSS 导致样式失效。
- **同步升级至 React 19 并用 `shadcn add` 重装官方原语**：会把 React 19 破坏性变更混入本次样式引擎迁移，并移除 React 18 依赖的 `forwardRef` 转发能力，因此暂不纳入本次基线升级。
- **同步打包发布 npm 组件包**：违背“安装后归属**宿主项目**自由定制”的核心定位，并显著增加发版、peerDependencies 兼容与主题覆盖复杂度。

## Consequences

- 根工作区与演示站使用 `@tailwindcss/vite` 与 CSS-first 配置，不再维护 `tailwind.config.ts`、`postcss.config.js` 与 `autoprefixer`。
- **官方原语**在 Tailwind 4 迁移中保留 React 18 `forwardRef` 结构，仅做最小化类名与 CSS 变量语法适配。
- **语义令牌**与独立样式表（`status-tag`、`result-card`）必须接受完整 CSS 颜色值，并由 `registry:smoke` 在真实 Tailwind 4 临时**宿主项目**中执行类型与样式编译双重校验。
- `v0.4.0` 起作为 Tailwind 4 基线版本；`#v0.3.0` 作为 Tailwind 3 最终兼容标签长期保留。
