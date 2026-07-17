# `<one-day-resume-mailbox>`

可嵌入正式游戏场景的邮箱、简历卡和投递机制。只有简历上沿中心明确进入邮箱窄缝后松开才算成功；碰到邮箱外壳不会误触发。成功时简历被吞入、邮旗抬起并盖上“已投递”印章。

组件不提供街景或人物，也不依赖框架。默认邮箱由 CSS 完整绘制；可通过 `mailbox-src` 替换邮箱外观，素材失败时自动回退到 CSS 邮箱。

## 引入

```html
<script type="module" src="./components/resume-mailbox/index.js"></script>

<one-day-resume-mailbox
  id="resumeMailbox"
  mailbox-src="./art/mailbox-cutout.png"
></one-day-resume-mailbox>
```

建议在宽度不小于 `720px`、高度约 `520px` 的桌面端游戏容器中使用。

## 操作

- 鼠标：拖动简历，将纸张上沿中心送进发光的“投递口”后松开。
- 键盘：按 `Tab` 聚焦简历，按 `Enter` 或 `Space` 完成等价投递。
- 内置“取回简历”按钮会调用 `reset()`。

鼠标命中规则是：简历上沿中心的横坐标位于窄缝左右各内收 `8px` 的范围内，纵坐标位于窄缝上方 `26px` 至下方 `12px`。需要调整难度时，可在组件源码顶部附近修改 `#hitsSlot()` 的容差。

## JavaScript API

```js
const mailbox = document.querySelector("one-day-resume-mailbox");

mailbox.reset();              // 取回简历并回到 idle
console.log(mailbox.progress); // 0 或 1
console.log(mailbox.phase);    // idle 或 complete
console.log(mailbox.isComplete);

mailbox.disabled = true;       // 暂停玩家操作，并反映为 disabled 属性
mailbox.mailboxSrc = "./art/new-mailbox.png"; // 动态替换邮箱外观
```

### 属性

| 属性 | 对应属性值 | 用途 |
| --- | --- | --- |
| `mailbox-src` | `mailboxSrc` | 可选。替换默认 CSS 邮箱外观；相对路径以宿主页面为基准。 |
| `disabled` | `disabled` | 暂停拖拽、命中检测和键盘投递。 |

组件区域默认透明，也可在宿主 CSS 设置 `--od-component-surface` 增加自己的交互区域底色。

## 事件

事件均会冒泡并穿过 Shadow DOM。

```js
mailbox.addEventListener("one-day:progress", ({ detail }) => {
  // detail: { progress: 1, phase: "complete", component, delivered, input }
});

mailbox.addEventListener("one-day:complete", ({ detail }) => {
  // detail: { progress: 1, component: "resume-mailbox", delivered: true, input }
});

mailbox.addEventListener("one-day:reset", ({ detail }) => {
  // detail.component === "resume-mailbox"
});
```

`input` 为 `"pointer"` 或 `"keyboard"`。

## 美术接入建议

`mailbox-src` 推荐使用透明 PNG 或 WebP，只包含邮箱物件，不要带街道背景。图片会以 `contain` 放入 `302×390px` 的邮箱容器。可替换图的投递口应大致位于素材左侧 `25%–80%`、顶部 `20%–26%`，以对齐组件保留的真实命中区域。外观素材加载失败时，CSS 邮箱、投递口、简历拖拽和所有反馈仍然可用。
