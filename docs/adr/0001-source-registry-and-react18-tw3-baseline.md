# 纯 GitHub 源码 Registry 与 React 18 / Tailwind 3 组件基线

Jing UI 继续仅通过 GitHub 源码 registry 分发组件，不发布 npm 组件包，且组件源码维持 React 18 与 Tailwind CSS 3 单轨基线（不维护 Tailwind 3/4 双套样式），同时要求新增组件避免使用破坏 React 19 兼容的写法。文档站（`docs-site`）因使用 Fumadocs 而独立运行在 Next.js 16 / React 19 / Tailwind 4 环境中，但通过 iframe 与独立锁文件与组件基线完全隔离，以兼顾主力业务宿主项目的直接安装兼容性和单套源码的低维护成本。

## Considered Options

- **立即升级或双轨维护 Tailwind 4 / React 19**：会引入两套样式验证与维护负担，而当前消费侧仍以 React 18 / Tailwind 3 为主；待主力宿主项目升级后再通过专项分支或版本迁移。
- **同步打包发布 npm 组件包**：虽然便于集中升级，但违背“安装后归属宿主项目自由定制”的核心定位，并显著增加发版、peerDependencies 兼容与主题覆盖复杂度。

## Consequences

- 组件源码不得引入依赖 Tailwind 4 专属语法或文档站依赖的写法。
- 每次迭代须保持演示站（Vite / React 18 / Tailwind 3）作为真实组件运行时与文档 iframe 预览来源。

## 后续

本文档按 git 历史恢复并作为历史决策记录保留；Tailwind 3 基线与裸 HSL 通道值已被 `docs/adr/0006-source-registry-react18-tw4-and-css-color-tokens.md` 取代，旧版 Tailwind 3 **宿主项目**通过 `#v0.3.0` 发布标签锁定。
