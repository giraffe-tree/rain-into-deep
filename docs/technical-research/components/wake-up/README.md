# `<one-day-wake-up>` 连续点击机制

一个不绑定人物或场景美术的连续操作组件。每次有效操作增加唤醒进度，停顿约 720ms 后进度缓慢回落，通常约 9 次连续操作完成。正式游戏使用 `target` 插槽传入本关需要唤醒的人物或物件。

## 引入与基础使用

```html
<script type="module" src="./components/wake-up/index.js"></script>

<!-- 不传内容时显示组件自带的中性靶点 -->
<one-day-wake-up id="wake-up"></one-day-wake-up>
```

组件为桌面端设计，容器最小宽度为 `720px`，推荐尺寸为 `960 × 520px`。内部样式封装在 Shadow DOM。

## `target` 插槽

把正式游戏的人物、闹钟、机器或其他可唤醒目标放入 `slot="target"`：

```html
<one-day-wake-up id="wake-up">
  <img
    slot="target"
    src="./game-art/sleeping-character.png"
    alt=""
    draggable="false"
  >
</one-day-wake-up>
```

插槽内容只承担视觉表现，外层组件提供按钮语义、命中区、键盘操作、晃动和波纹反馈。不要在 `target` 内放置按钮、链接或其他交互控件。建议图片使用透明背景，并让主体填满素材画布；组件会以 `object-fit: contain` 显示。

## 公共 API

```js
const wakeUp = document.querySelector("one-day-wake-up");

wakeUp.reset();
wakeUp.setAttribute("disabled", "");
wakeUp.removeAttribute("disabled");

console.log(wakeUp.progress);   // 0—1
console.log(wakeUp.phase);      // idle | active | complete
console.log(wakeUp.isComplete); // boolean
```

## 事件

事件均会穿过 Shadow DOM 并向上冒泡：

```js
wakeUp.addEventListener("one-day:progress", ({ detail }) => {
  // { progress, phase, component: "wake-up", clicks }
});

wakeUp.addEventListener("one-day:complete", ({ detail }) => {
  // { progress: 1, component: "wake-up", clicks }
});

wakeUp.addEventListener("one-day:reset", ({ detail }) => {
  // { component: "wake-up" }
});
```

## 操作方式

- 鼠标：连续点击目标。
- 键盘：目标获得焦点后连续按 `Enter` 或 `Space`。
- 内部“重置机制”按钮和公开 `reset()` 行为一致。
- `prefers-reduced-motion: reduce` 开启时，自动弱化晃动和波纹动画。

组件不读取或引用任何人物、背景图片，游戏壳层可以自由替换 `target` 内容，不需要修改机制代码。
