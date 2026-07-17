# One Day 游戏交互组件库

本目录提供 5 个零依赖、桌面端优先的原生 Web Components。它们只负责交互物件、输入、进度和完成反馈，不拥有正式关卡的背景、人物或剧情状态。

## 在线展示页

启动项目后访问：

```text
http://localhost:4173/docs/technical-research/components/showcase.html
```

## 一次引入全部组件

```html
<script type="module" src="./components/index.js"></script>
```

也可以只加载实际使用的单个组件：

```html
<script type="module" src="./components/time-lapse/index.js"></script>
```

## 组件列表

| 标签 | 交互 | 美术接入 | 使用文档 |
| --- | --- | --- | --- |
| `<one-day-wake-up>` | 连续点击与衰减 | `target` 插槽 | [文档](./wake-up/README.md) |
| `<one-day-wipe-glass>` | Canvas 雾层擦除 | `behind` 插槽 | [文档](./wipe-glass/README.md) |
| `<one-day-memory-puzzle>` | 三片拖拽吸附 | `image-src` 属性 | [文档](./memory-puzzle/README.md) |
| `<one-day-resume-mailbox>` | 简历精准投递 | `mailbox-src` 属性 | [文档](./resume-mailbox/README.md) |
| `<one-day-time-lapse>` | 双圈圆周拖动 | CSS 变量主题 | [文档](./time-lapse/README.md) |

## 统一监听

```js
const chapter = document.querySelector("[data-game-chapter]");

chapter.addEventListener("one-day:progress", ({ detail }) => {
  saveTemporaryProgress(detail.component, detail.progress);
});

chapter.addEventListener("one-day:complete", ({ detail }) => {
  unlockNextBeat(detail.component);
});
```

统一契约见 [COMPONENT-CONTRACT.md](./COMPONENT-CONTRACT.md)。每个组件都提供 `reset()`，支持 `disabled` 属性，并在 Shadow DOM 内隔离样式。
