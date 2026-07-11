# 听雨 · Rain Lab

一个模拟校园雨景的 Web 技术验证。项目使用一张静态场景图，通过 Canvas 2D 粒子、CSS 分层和 Web Audio 实时合成雨幕、涟漪、雾气、闪电与环境雨声。

## 运行

```bash
npm run dev
```

打开 <http://localhost:4173>。

## 可验证交互

- 细雨 / 中雨 / 骤雨三档预设
- 连续调节雨量与风向
- 开关程序化环境雨声和远处闪电
- 暂停或继续雨幕
- 点击画面下部生成涟漪
- 打开页面内的简要技术说明

完整方案、算法与验收记录见 [`docs/rain-simulation-technical-validation.md`](./docs/rain-simulation-technical-validation.md)。
