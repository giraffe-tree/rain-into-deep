# `<one-day-wipe-glass>` 左右擦玻璃机制

纯玻璃交互组件，只提供窗框、玻璃质感、Canvas 雾层、擦除反馈和完成判定，不包含任何叙事背景。玩家按住鼠标左右往复擦除水雾；擦净约 56% 的有效区域后完成。

## 引入与基础使用

```html
<script type="module" src="./components/wipe-glass/index.js"></script>

<!-- 不传内容时，玻璃后方显示中性色块 -->
<one-day-wipe-glass id="window-mechanic"></one-day-wipe-glass>
```

组件只面向桌面网页，最小宽度为 `720px`，推荐尺寸为 `960 × 520px`。Canvas 会适配实际容器和设备像素比，尺寸变化后会按归一化坐标重绘已有擦痕。

## `behind` 插槽

通过 `slot="behind"` 提供玻璃后方的正式游戏场景：

```html
<one-day-wipe-glass id="window-mechanic">
  <img
    slot="behind"
    src="./game-art/view-outside-window.png"
    alt=""
    draggable="false"
  >
</one-day-wipe-glass>
```

也可以传入游戏自己的 DOM 场景：

```html
<one-day-wipe-glass>
  <div slot="behind" class="animated-game-scene" aria-hidden="true"></div>
</one-day-wipe-glass>
```

插槽内容会铺满玻璃区域并位于玻璃质感和水雾之下，只承担视觉表现。不要在 `behind` 中放置需要点击、聚焦或输入的控件。

## 公共 API

```js
const windowMechanic = document.querySelector("one-day-wipe-glass");

windowMechanic.reset();
windowMechanic.setAttribute("disabled", "");
windowMechanic.removeAttribute("disabled");

console.log(windowMechanic.progress);   // 0—1（按完成门槛归一化）
console.log(windowMechanic.phase);      // idle | active | complete
console.log(windowMechanic.isComplete); // boolean
```

## 事件

```js
windowMechanic.addEventListener("one-day:progress", ({ detail }) => {
  // { progress, phase, component: "wipe-glass", coverage, strokes }
  // coverage 为实际覆盖比例，progress 为按 56% 门槛归一化后的章节进度。
});

windowMechanic.addEventListener("one-day:complete", ({ detail }) => {
  // { progress: 1, component: "wipe-glass", coverage, strokes }
});

windowMechanic.addEventListener("one-day:reset", ({ detail }) => {
  // { component: "wipe-glass" }
});
```

所有事件均设置了 `bubbles: true` 与 `composed: true`，可由游戏章节容器统一监听。

## 操作方式

- 鼠标：在玻璃框内按住并左右移动。以横向为主的路径才会擦除，减少垂直误触。
- 键盘：聚焦玻璃框，反复按 `←` / `→`；到达边缘后自动换到下一行。
- “重新起雾”按钮与 `reset()` 都会恢复完整雾层。
- 开启 `prefers-reduced-motion: reduce` 时，完成淡出会自动缩短。

组件不引用任何背景图片。正式关卡只需更换 `behind` 插槽，擦除机制及完成判断保持不变。
