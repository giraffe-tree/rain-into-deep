# `<one-day-time-lapse>` 时间流逝组件

一个独立的游戏交互物件：玩家绕表盘拖动两圈，把 24 小时压缩为一次圆周操作。组件不包含城市、天空或其他关卡背景，可直接叠加到后续游戏场景中。

内部包含高完成度时钟、24 小时时段色环、当前时段标记、两圈进度和实时读数。玩家在完成前可以反向拖动；完成状态会锁定，调用 `reset()` 后可重新开始。

## 引入与使用

```html
<script type="module" src="./components/time-lapse/index.js"></script>

<one-day-time-lapse id="time-scene"></one-day-time-lapse>
```

组件是零依赖的原生 Web Component，内部结构和样式封装在 Shadow DOM 中。推荐放入宽度不小于 720px 的电脑端游戏容器。

## 操作与反馈

- 鼠标：按住表盘，沿圆周顺时针拖动以推进时间；完成前逆时针拖动可以倒退。
- 键盘：聚焦表盘后，`↑` / `→` 推进 15°，`↓` / `←` 倒退 15°；每步为 30 分钟。
- 时段色环：从 06:00 开始，依次显示清晨、白昼、傍晚和夜晚；外圈标记同步移动。
- 圈数：一圈代表 12 小时，两条短进度线分别确认第一圈和第二圈。
- 完成：累计转动 720°，即两圈、24 小时。完成后锁定，避免完成事件重复派发。
- 重玩：点击“回到清晨”，或调用 `reset()`。

表盘使用 `role="slider"`，会同步更新已经流逝的小时数和当前时间。

## 公共 API

### `disabled`

原生布尔属性。设置后禁用鼠标、键盘和内部重置按钮，并同步表盘的 `aria-disabled`。

```js
const clock = document.querySelector("one-day-time-lapse");
clock.toggleAttribute("disabled", true);
clock.toggleAttribute("disabled", false);
```

### `reset()`

恢复到 06:00、0 圈进度并解除完成锁定，同时派发 `one-day:reset`。

```js
document.querySelector("one-day-time-lapse").reset();
```

## 公共事件

所有事件均为 `bubbles: true`、`composed: true`，可在游戏章节容器统一监听。

### `one-day:progress`

有效操作改变进度时派发：

```js
{
  progress: 0.5,
  phase: "active",
  component: "time-lapse",
  source: "pointer",       // "pointer" | "keyboard"
  degrees: 360,
  elapsedHours: 12,
  turns: 1,
  time: "18:00"
}
```

### `one-day:complete`

第一次到达 720° 时派发。`detail.progress` 为 `1`，并附带与进度事件相同的结果字段。一次游玩只会派发一次。

### `one-day:reset`

调用 `reset()` 或点击内部重置按钮时派发：

```js
{ component: "time-lapse" }
```

## 自定义视觉主题

组件不依赖图片资产。游戏可以直接覆盖以下 CSS 变量，使时钟匹配具体关卡背景：

```css
one-day-time-lapse {
  --od-stage-height: 520px;
  --od-clock-size: 330px;
  --od-clock-number-radius: -122px;
  --od-clock-hand-length: 109px;

  --od-time-surface: transparent; /* 时钟周围保持透明 */
  --od-time-panel: #f4efe4;       /* 色环标记描边 */
  --od-time-face: #f7f1e5;
  --od-time-ink: #334846;
  --od-time-muted: #768582;
  --od-time-bezel: #526a66;
  --od-time-hand: #ca7052;
  --od-time-progress: #d59a68;

  --od-time-dawn: #e9bb86;
  --od-time-day: #91b6b6;
  --od-time-dusk: #cf795d;
  --od-time-night: #465c6b;
}
```

组件默认让时钟周围保持透明，可直接叠加到关卡背景。建议将 `--od-clock-size` 保持在 290–350px；大幅改变尺寸时同步调整数字半径和指针长度。

## 接入示例

```js
const chapter = document.querySelector("[data-chapter]");

chapter.addEventListener("one-day:progress", (event) => {
  if (event.detail.component !== "time-lapse") return;
  chapter.style.setProperty("--chapter-progress", event.detail.progress);
});

chapter.addEventListener("one-day:complete", (event) => {
  if (event.detail.component !== "time-lapse") return;
  unlockNextScene(event.detail);
});
```

组件移出 DOM 时会注销自己的输入监听器，重新插入时自动恢复。内部没有定时器，画面完全由玩家输入决定，并遵循系统的“减少动态效果”设置。
