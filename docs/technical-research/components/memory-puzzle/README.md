# `<one-day-memory-puzzle>`

可嵌入正式游戏场景的三片拼图交互物件。玩家把每片拖到对应虚线框附近后自动吸附；三片归位即完成。组件不提供场景背景或人物，也不依赖框架。

## 引入

```html
<script type="module" src="./components/memory-puzzle/index.js"></script>

<one-day-memory-puzzle
  id="memoryPuzzle"
  image-src="./art/memory-photo.png"
></one-day-memory-puzzle>
```

建议在宽度不小于 `720px`、高度约 `520px` 的桌面端游戏容器中使用。组件本身占满父容器宽度。

## 操作

- 鼠标：拖动碎片；碎片左上角进入对应位置 `82px` 的吸附半径后归位。
- 键盘：按 `Tab` 聚焦某片，按 `Enter` 或 `Space` 将其放进正确位置。
- 内置“打散碎片”按钮会调用 `reset()`。

## JavaScript API

```js
const puzzle = document.querySelector("one-day-memory-puzzle");

puzzle.reset();              // 打散并回到 idle
console.log(puzzle.progress); // 0、1/3、2/3 或 1
console.log(puzzle.phase);    // idle、active 或 complete
console.log(puzzle.isComplete);

puzzle.disabled = true;      // 暂停玩家操作，并反映为 disabled 属性
puzzle.imageSrc = "./art/another-photo.png"; // 动态替换拼图画面
```

### 属性

| 属性 | 对应属性值 | 用途 |
| --- | --- | --- |
| `image-src` | `imageSrc` | 可选。作为三片共享的完整拼图画面；相对路径以宿主页面为基准。 |
| `disabled` | `disabled` | 暂停拖拽、吸附和键盘放置。 |

未传 `image-src` 时，三片使用连续的赛璐璐色块渐变，交互与事件保持完整。还可在宿主 CSS 设置 `--od-puzzle-color` 调整物件底色，或设置 `--od-component-surface` 为组件交互区域增加自己的表面色。

## 事件

事件均会冒泡并穿过 Shadow DOM。

```js
puzzle.addEventListener("one-day:progress", ({ detail }) => {
  // detail: { progress, phase, component, placed, total, piece, input }
});

puzzle.addEventListener("one-day:complete", ({ detail }) => {
  // detail.progress === 1
  // detail.component === "memory-puzzle"
});

puzzle.addEventListener("one-day:reset", ({ detail }) => {
  // detail.component === "memory-puzzle"
});
```

`input` 为 `"pointer"` 或 `"keyboard"`，`piece` 为刚归位碎片的 `0–2` 索引。

## 美术接入建议

`image-src` 可以使用 `16:9` 至 `3:1` 的横图，组件取画面中央横向区域并连续切成三段，不需要预先抠成三张图。主体细节应避开两条竖向接缝。组件区域默认透明，便于直接叠加到后续游戏场景；纯色降级仍保留编号、虚线目标、键盘操作和全部事件。
