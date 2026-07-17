# One Day 交互组件契约

所有组件采用原生 Web Components，不依赖框架，可以直接用于当前静态项目，也可以在 React、Vue 或其他游戏壳层中挂载。

## 公共 API

每个组件必须：

- 继承 `OneDayGameComponent`。
- 提供公开的 `reset()` 方法。
- 支持原生 `disabled` 属性。
- 把内部样式放在 Shadow DOM，避免污染正式游戏页面。
- 桌面端最小使用宽度为 720px，推荐尺寸为 960×520px。

## 公共事件

| 事件 | 触发时机 | `detail` 基础字段 |
| --- | --- | --- |
| `one-day:progress` | 有效操作改变进度时 | `progress`、`phase` |
| `one-day:complete` | 每轮第一次达到完成状态时 | `progress: 1`、`phase: "complete"` 与组件结果 |
| `one-day:reset` | 调用 `reset()` 或点击内部重置时 | 可选组件信息 |

事件均设置 `bubbles: true` 与 `composed: true`，可以在游戏章节容器统一监听。
基础字段在基类中最终写入，组件附加信息不能覆盖 `progress` 与 `phase`；完成事件每轮最多派发一次，只有调用 `reset()` 后才会重新解锁。

## 视觉资产约定

组件本身不打包场景背景或人物。正式游戏通过插槽或属性传入可替换美术，相对路径以宿主页面为基准：

```html
<one-day-memory-puzzle image-src="./game-art/memory.png"></one-day-memory-puzzle>
<one-day-resume-mailbox mailbox-src="./game-art/mailbox.png"></one-day-resume-mailbox>
```

图片生成与代码占位必须可降级：资产加载失败时，组件仍然显示 CSS 物件、说明和可操作目标，不得变成空白。

## 命名

| 组件 | 自定义元素标签 |
| --- | --- |
| 连续点击机制 | `<one-day-wake-up>` |
| 擦玻璃 | `<one-day-wipe-glass>` |
| 三块拼图 | `<one-day-memory-puzzle>` |
| 投简历 | `<one-day-resume-mailbox>` |
| 时间流逝 | `<one-day-time-lapse>` |
