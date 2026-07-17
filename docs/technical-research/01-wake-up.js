const wakeScene = document.querySelector("#wakeScene");
const sleeper = document.querySelector("#sleeper");
const wakePercent = document.querySelector("#wakePercent");
const wakeStatus = document.querySelector("#wakeStatus");
const resetWake = document.querySelector("#resetWake");

let wake = 0;
let complete = false;
let lastFrame = performance.now();
let decayDelay = 0;

function renderWake() {
  const normalized = Math.min(1, wake / 100);
  wakeScene.style.setProperty("--wake", normalized.toFixed(3));
  wakePercent.textContent = `${Math.round(wake)}%`;
  sleeper.setAttribute("aria-label", complete ? "人物已经醒来" : `连续点击摇醒人物，当前 ${Math.round(wake)}%`);

  if (complete) {
    wakeStatus.textContent = "醒了：今天从这里开始";
    wakeStatus.dataset.state = "done";
  } else if (wake >= 65) {
    wakeStatus.textContent = "快醒了，再叫几次";
  } else if (wake >= 25) {
    wakeStatus.textContent = "听见了，但还没睁眼";
  } else if (wake > 0) {
    wakeStatus.textContent = "睡意正在松动";
  } else {
    wakeStatus.textContent = "等待第一次呼唤";
  }
}

function nudgeWake() {
  if (complete) return;
  wake = Math.min(100, wake + 12);
  decayDelay = 620;
  wakeScene.classList.remove("is-jolting");
  void wakeScene.offsetWidth;
  wakeScene.classList.add("is-jolting");
  if (wake >= 100) {
    wake = 100;
    complete = true;
  }
  renderWake();
}

function reset() {
  wake = 0;
  complete = false;
  decayDelay = 0;
  wakeScene.classList.remove("is-jolting");
  delete wakeStatus.dataset.state;
  renderWake();
}

function tick(now) {
  const delta = Math.min(40, now - lastFrame);
  lastFrame = now;
  if (!complete && wake > 0) {
    if (decayDelay > 0) decayDelay -= delta;
    else {
      wake = Math.max(0, wake - delta * 0.012);
      renderWake();
    }
  }
  requestAnimationFrame(tick);
}

sleeper.addEventListener("click", nudgeWake);
sleeper.addEventListener("keydown", (event) => {
  if (event.code === "Space" || event.code === "Enter") {
    event.preventDefault();
    nudgeWake();
  }
});
resetWake.addEventListener("click", reset);
renderWake();
requestAnimationFrame(tick);
