# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

在中文 B 端中后台项目中工作的 React 开发者，通常已经使用 shadcn/ui、Tailwind CSS 4 与 TypeScript，需要为宿主项目补齐高频交互、数据展示与页面级组合能力。编码助手也是二级用户，通过仓库内的结构化索引查询组件分层、依赖与安装命令。

## Product Purpose

Jing UI 是一个可直接从 GitHub 安装的个人 shadcn 组件源码仓库。它把组件源码直接写入宿主项目，让团队在安装后继续定制；配套的演示站与文档站展示真实分发源码的行为、API 与组合方式。

## Positioning

以 GitHub 源码 registry 分发可复制、可组合的组件源码，而不是发布受版本锁定的 npm 黑盒包。演示、文档与安装项共享同一份组件源码，安装后代码归宿主项目所有。

## Operating Context

- 宿主项目先执行 `shadcn init` 并配置 Tailwind CSS 4 与 `components.json`，再通过 `pnpm dlx shadcn@latest add` 等命令安装分发项。
- 根目录 `registry.json` 是分发清单；`src/demo/component-catalog.ts` 是文档站与演示站共享的组件元数据来源。
- 组件源码位于 `src/registry/ui/` 与 `src/registry/business/`；演示站使用 Vite + React 18，文档站 `docs-site/` 使用 Next.js 16 + Fumadocs 独立依赖，并静态导出到 GitHub Pages。
- 当前版本为 `v0.7.0`，registry 中有 31 个分发项：28 个公开展示项（4 个覆写原语、20 个通用组件、4 个业务块），另有 1 个内部辅助项和 2 个过渡期废弃项。

## Capabilities and Constraints

- 公开组件覆盖表单输入、数据展示、导航流程、状态反馈、业务块与高级交互六类场景；上传、AI 流式对话与全局快捷键由宿主通过受控回调接入，组件不内置请求、模型 SDK 或全局键盘监听。
- 分发组件只引用通用 shadcn 语义令牌，不依赖原业务项目的 API、路由、权限或专有状态。
- 支持浅色、深色、跟随系统，以及钴蓝、橘红、森林绿、紫罗兰四套主色。
- 技术基线为 React 18、TypeScript、Tailwind CSS 4、Radix 版 shadcn 原语与 Vite；文档站单独使用 React 19 / Next.js 16 / Fumadocs 16。
- 业务块通过 Props 接收数据与交互回调，不直接请求接口。

## Brand Commitments

- 产品名称保持 `Jing UI` / `jing/ui`，标识为现有的几何 `j/ui` 图形。
- 默认品牌主色为钴蓝 `#2f56ea`；同时保留四套主色名称：钴蓝、橘红、森林绿、紫罗兰。
- 许可为 MIT；自有组件与上游组件来源说明见 `NOTICE.md`。
- 领域术语以 `GLOSSARY.md` 为准（分发项、宿主项目、覆写原语、业务块等），避免使用别名替换。

## Evidence on Hand

- 产品说明与安装方式：`README.md`、`docs-site/content/docs/installation.mdx`
- 术语与架构决策：`GLOSSARY.md`、`docs/adr/`
- 分发清单与示例源码：`registry.json`、`src/registry/`、`src/demo/`
- 文档内容与站点配置：`docs-site/content/docs/`、`docs-site/design.md`、`docs-site/app/global.css`
- 许可与来源说明：`LICENSE`、`NOTICE.md`

## Product Principles

1. 源码写入宿主项目后应保持可读、可改、可回滚，不以黑盒依赖取代定制能力。
2. 组件表现由宿主项目的语义令牌决定，默认主题只是可替换的起点。
3. 优先补齐中文 B 端中后台高频闭环，再扩展低频能力。
4. 文档、演示与安装项必须指向同一份真实源码，示例不得脱离分发实现。
5. 组件元数据与仓库索引应同时服务人类开发者与编码助手。

## Accessibility & Inclusion

- 交互控件需要可见的 `focus-visible` 焦点环、中文无障碍名称和键盘操作路径。
- 支持 `prefers-reduced-motion: reduce`，运动仅作为渐进增强，内容默认可见。
- 文档站需在 390px 窄屏、浅色与深色、四套主色下保持可读与无横向溢出。
