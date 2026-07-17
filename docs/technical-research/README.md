# One Day：桌面 Web 游戏交互调研

本目录是一套面向电脑端网页的交互研究包，用 5 个可以直接操作的原型验证动作，并提供 5 个可接入后续游戏的原生 Web Components。目录使用英文名 `technical-research`，正文保留中文，方便产品、设计和前端共同评审。

## 直接体验

启动项目后访问：

```text
http://localhost:4173/docs/technical-research/index.html
```

总览页会依次进入以下 5 个原型：

1. [连续点击摇醒人物](./01-wake-up.html)
2. [左右滑动擦玻璃](./02-wipe-glass.html)
3. [三个碎片拼图](./03-puzzle.html)
4. [把简历投进邮箱](./04-mailbox.html)
5. [转动时钟模拟时间流逝](./05-time-lapse.html)

可复用组件统一入口：

- [组件库展示页](./components/showcase.html)
- [组件库使用说明](./components/README.md)
- [统一组件契约](./components/COMPONENT-CONTRACT.md)

## 研究边界

- 只研究电脑端网页，最低设计宽度为 1120px。
- 输入设备以鼠标为主，同时给关键动作保留键盘通道。
- 原型关注动作、状态和反馈，不包含正式剧情、存档、音效和美术资源生产。
- 每页都是独立场景，可单独打开，也可从总览页顺序体验。
- 页面无第三方运行时依赖，使用 HTML、CSS、Canvas 与原生 JavaScript。

## 文档导航

- [交互探索](./interaction-exploration.md)：5 个动作为什么这样设计、有哪些备选形式、推荐哪一种。
- [实现说明](./implementation-notes.md)：页面结构、状态模型、关键参数与后续接入方式。
- [测试计划](./test-plan.md)：桌面浏览器、输入行为、完成条件和异常路径的验收清单。
- [组件库](./components/README.md)：正式游戏接入方式、统一事件和单组件文档入口。

## 文件结构

```text
technical-research/
├── index.html                 # 研究入口
├── 01-wake-up.html/js         # 连续点击
├── 02-wipe-glass.html/js      # Canvas 擦除
├── 03-puzzle.html/js          # 三块拼图
├── 04-mailbox.html/js         # 拖拽投递
├── 05-time-lapse.html/js      # 圆周拖动
├── shared.css/js              # 共享视觉和导航
├── components/                # 五个可复用 Web Components
├── assets/components/         # 邮箱透明图与拼图内容图
├── interaction-exploration.md
├── implementation-notes.md
└── test-plan.md
```
