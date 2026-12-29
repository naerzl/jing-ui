# FilterBar 采用组合式容器而非 Schema 配置驱动

`FilterBar` 以组合式表单与布局容器（`<FilterBar>` + `<FilterBarItem>`）发布，而不像 `DataTable` 一样采用 JSON Schema 配置驱动。在源码 registry 分发模式下，Schema 驱动的筛选栏必须把输入框、单选、多选、日期选择器等全部子组件耦合为强制依赖，且会弱化自定义业务筛选控件的 TypeScript 类型推导；组合式方案让宿主项目仅安装实际用到的控件，天然兼容任意表单库与定制控件。

## Considered Options

- **纯 Schema 配置驱动（`fields={[...]}`）**：虽然配置紧凑，但会强制拉取全量筛选控件依赖，不利于按需安装，也难以承载自定义联动控件。
- **同时提供组合式底层与 Schema 封装层**：在当前阶段会引入双套 API 与额外维护成本。

## Consequences

- `FilterBar` 自身不依赖 `input`、`select`、`multi-select`、`date-picker` 等子组件，安装体积最小。
- 内置 `<form>` 语义、响应式栅格与 `visibleCount` 折叠展开能力，保持中后台高频交互开箱即用。
