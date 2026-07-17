import "./index.js";

const meta = {
  wake: { kicker: "01 / CLICK RHYTHM", title: "连续点击机制", docs: "./wake-up/README.md" },
  glass: { kicker: "02 / CANVAS ERASE", title: "可擦玻璃", docs: "./wipe-glass/README.md" },
  puzzle: { kicker: "03 / DRAG & SNAP", title: "三片拼图", docs: "./memory-puzzle/README.md" },
  mail: { kicker: "04 / PRECISE DROP", title: "邮箱与简历", docs: "./resume-mailbox/README.md" },
  time: { kicker: "05 / CIRCULAR DRAG", title: "时间时钟", docs: "./time-lapse/README.md" },
};

const navItems = [...document.querySelectorAll(".nav-item")];
const demos = [...document.querySelectorAll(".component-demo")];
const output = document.querySelector("#eventOutput");
const consoleDot = document.querySelector(".console-dot");
const disabledButton = document.querySelector("#toggleDisabled");
let current = "wake";

function activeComponent() {
  return document.querySelector(`[data-demo="${current}"]`)?.firstElementChild;
}

function selectDemo(key) {
  current = key;
  navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.target === key));
  demos.forEach((demo) => {
    const active = demo.dataset.demo === key;
    demo.hidden = !active;
    demo.classList.toggle("is-active", active);
  });
  document.querySelector("#previewKicker").textContent = meta[key].kicker;
  document.querySelector("#previewTitle").textContent = meta[key].title;
  document.querySelector("#docsLink").href = meta[key].docs;
  disabledButton.textContent = activeComponent().hasAttribute("disabled") ? "启用组件" : "禁用组件";
  output.textContent = "等待操作…";
  consoleDot.classList.remove("is-live");
}

navItems.forEach((item) => item.addEventListener("click", () => selectDemo(item.dataset.target)));

document.querySelector("#resetCurrent").addEventListener("click", () => activeComponent()?.reset());
disabledButton.addEventListener("click", () => {
  const component = activeComponent();
  component.toggleAttribute("disabled");
  disabledButton.textContent = component.hasAttribute("disabled") ? "启用组件" : "禁用组件";
});

document.querySelector(".component-frame").addEventListener("one-day:progress", (event) => {
  output.textContent = `${event.type} ${JSON.stringify(event.detail)}`;
  consoleDot.classList.add("is-live");
});

document.querySelector(".component-frame").addEventListener("one-day:complete", (event) => {
  output.textContent = `${event.type} ${JSON.stringify(event.detail)}`;
  consoleDot.classList.add("is-live");
});

document.querySelector(".component-frame").addEventListener("one-day:reset", (event) => {
  output.textContent = `${event.type} ${JSON.stringify(event.detail)}`;
  consoleDot.classList.remove("is-live");
});

selectDemo(current);
