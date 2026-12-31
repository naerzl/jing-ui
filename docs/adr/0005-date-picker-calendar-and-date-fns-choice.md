# DatePicker 组合官方 Calendar 与 date-fns

`DatePicker` 与 `DateRangePicker` 直接组合官方 shadcn `calendar`（基于 `react-day-picker` 与 `date-fns` 中文 locale），尽管仓库中的 `TimeText` 已依赖 `dayjs`。在源码 registry 模式下，每个分发项独立声明自身所需的 npm 依赖，消费方不会被迫为未使用组件下载额外日期库；复用官方 `calendar` 可直接继承完整的键盘导航、焦点管理与无障碍能力，避免自研维护纯 `dayjs` 日历组件。

## Considered Options

- **基于 `dayjs` 自研日历组件**：可以统一日期库依赖，但需自行维护网格渲染、键盘导航、范围高亮与无障碍语义，长期维护成本显著高于收益。
- **首版一并支持时分秒 `DateTimePicker`**：会明显增加弹窗交互复杂度与边界问题；先聚焦高频的单日、范围与快捷预设选择。

## Consequences

- `date-picker` 分发项使用原生 `Date` / `{ from?: Date; to?: Date }` 作为值类型，与 `react-day-picker` 零转换对接。
- `TimeText` 保持 `dayjs` 依赖不变，两者互不耦合。

## 后续

`DateTimePicker`（时分秒）的后续定案见 `docs/adr/0011-v0-7-deferred-items.md`：沿用官方 `calendar` + `date-fns`、不新增日期库，作为 `v0.8.0` 候选独立分发项 `date-time-picker`。
