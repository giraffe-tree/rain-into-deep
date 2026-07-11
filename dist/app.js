const stage = document.querySelector("#gameStage");
const protagonist = document.querySelector("#protagonist");
const actTwoScene = document.querySelector("#actTwoScene");
const umbrellaInteraction = document.querySelector("#umbrellaInteraction");
const storyLine = document.querySelector("#storyLine");
const interactionHint = document.querySelector("#interactionHint");
const interactionTrack = document.querySelector("#interactionTrack");
const progressFill = document.querySelector("#progressFill");
const actNumber = document.querySelector("#actNumber");
const actTitle = document.querySelector("#actTitle");
const actFolio = document.querySelector("#actFolio");
const nextActButton = document.querySelector("#nextActButton");
const backButton = document.querySelector("#backButton");
const resetButton = document.querySelector("#resetButton");

const state = {
  act: 1,
  wake: 0,
  wakeComplete: false,
  lastActionAt: 0,
  decayDelay: 900,
  holding: false,
  holdStartedAt: 0,
  holdProgress: 0,
  holdDuration: 1450,
  holdFrame: 0,
  umbrellaOpen: false,
};

const actOneLines = [
  { at: 0, text: "放学后的教室，只剩雨声。", hint: "点击她，试着摇醒她" },
  { at: 18, text: "她的肩膀轻轻颤了一下。", hint: "再试一次" },
  { at: 42, text: "耳机里，似乎还放着什么。", hint: "保持节奏" },
  { at: 68, text: "她听见了吗？", hint: "就快醒了" },
  { at: 100, text: "……雨还没停。", hint: "去门口拿伞" },
];

let shownLine = actOneLines[0];

function setStory(text, hint) {
  storyLine.classList.add("is-changing");
  window.setTimeout(() => {
    storyLine.querySelector("p").textContent = text;
    interactionHint.textContent = hint;
    storyLine.classList.remove("is-changing");
  }, 150);
}

function updateProgress(value, label) {
  const progress = Math.max(0, Math.min(100, value));
  progressFill.style.width = `${progress}%`;
  interactionTrack.setAttribute("aria-valuenow", String(Math.round(progress)));
  if (label) interactionTrack.setAttribute("aria-label", label);
}

function lineForWake() {
  return [...actOneLines].reverse().find((line) => state.wake >= line.at) || actOneLines[0];
}

function changeActOneLine(nextLine) {
  if (nextLine === shownLine) return;
  shownLine = nextLine;
  setStory(nextLine.text, nextLine.hint);
}

function renderActOne() {
  updateProgress(state.wake, "唤醒进度");
  protagonist.setAttribute("aria-label", state.wakeComplete ? "主角已经醒来" : `点击摇醒主角，当前进度 ${Math.round(state.wake)}%`);
  changeActOneLine(lineForWake());

  if (state.wakeComplete) {
    protagonist.classList.add("is-complete");
    nextActButton.hidden = false;
    resetButton.hidden = false;
  }
}

function shakeAwake() {
  if (state.act !== 1 || state.wakeComplete) return;

  state.wake = Math.min(100, state.wake + 18);
  state.lastActionAt = performance.now();
  protagonist.classList.remove("is-shaking");
  void protagonist.offsetWidth;
  protagonist.classList.add("is-shaking");

  if (state.wake >= 100) {
    state.wake = 100;
    state.wakeComplete = true;
  }

  renderActOne();
}

function enterActTwo({ instant = false } = {}) {
  if (state.act === 2) return;
  state.act = 2;
  state.holding = false;
  state.holdProgress = 0;
  cancelAnimationFrame(state.holdFrame);
  if (!instant) stage.classList.add("is-transitioning");

  const switchScene = () => {
    stage.dataset.act = "2";
    actTwoScene.setAttribute("aria-hidden", "false");
    umbrellaInteraction.tabIndex = 0;
    protagonist.tabIndex = -1;
    actNumber.textContent = "第二幕";
    actTitle.textContent = "撑伞。";
    actFolio.textContent = "ACT 02 / OPEN UMBRELLA";
    nextActButton.hidden = true;
    resetButton.hidden = true;
    backButton.hidden = false;
    updateProgress(0, "撑伞进度");
    setStory("她站在门口，看着雨落下来。", "长按她手边的伞，不要松开");
    window.history.replaceState(null, "", "#act-2");
    window.setTimeout(() => {
      stage.classList.remove("is-transitioning");
      umbrellaInteraction.focus({ preventScroll: true });
    }, instant ? 0 : 620);
  };

  window.setTimeout(switchScene, instant ? 0 : 300);
}

function returnToActOne() {
  cancelHold(true);
  state.act = 1;
  stage.classList.add("is-transitioning");
  window.setTimeout(() => {
    stage.dataset.act = "1";
    actTwoScene.setAttribute("aria-hidden", "true");
    umbrellaInteraction.tabIndex = -1;
    protagonist.tabIndex = 0;
    actNumber.textContent = "第一幕";
    actTitle.textContent = "醒醒。";
    actFolio.textContent = "ACT 01 / WAKE UP";
    backButton.hidden = true;
    nextActButton.hidden = !state.wakeComplete;
    resetButton.hidden = !state.wakeComplete;
    updateProgress(state.wake, "唤醒进度");
    const line = lineForWake();
    shownLine = line;
    setStory(line.text, line.hint);
    window.history.replaceState(null, "", window.location.pathname);
    window.setTimeout(() => {
      stage.classList.remove("is-transitioning");
      protagonist.focus({ preventScroll: true });
    }, 620);
  }, 300);
}

function completeUmbrella() {
  state.holding = false;
  state.holdProgress = 100;
  state.umbrellaOpen = true;
  cancelAnimationFrame(state.holdFrame);
  umbrellaInteraction.classList.remove("is-holding");
  umbrellaInteraction.classList.add("is-open");
  stage.classList.add("umbrella-is-open");
  updateProgress(100, "雨伞已撑开");
  umbrellaInteraction.setAttribute("aria-label", "雨伞已经撑开");
  setStory("咔哒——伞面在雨里撑开。", "她终于可以走进雨里");
  resetButton.textContent = "再撑一次";
  resetButton.hidden = false;
  window.setTimeout(() => umbrellaInteraction.classList.add("is-stepping"), 900);
}

function advanceHold(now) {
  if (!state.holding || state.umbrellaOpen) return;
  state.holdProgress = Math.min(100, ((now - state.holdStartedAt) / state.holdDuration) * 100);
  umbrellaInteraction.style.setProperty("--hold-progress", `${state.holdProgress * 3.6}deg`);
  updateProgress(state.holdProgress, "撑伞进度");

  if (state.holdProgress >= 100) {
    completeUmbrella();
    return;
  }
  state.holdFrame = requestAnimationFrame(advanceHold);
}

function startHold(event) {
  if (state.act !== 2 || state.umbrellaOpen || state.holding) return;
  if (event.type === "pointerdown" && event.button !== 0) return;
  event.preventDefault();
  state.holding = true;
  state.holdStartedAt = performance.now() - (state.holdProgress / 100) * state.holdDuration;
  umbrellaInteraction.classList.add("is-holding");
  setStory("伞骨正在一点点张开。", "继续按住");
  if (event.pointerId !== undefined) umbrellaInteraction.setPointerCapture?.(event.pointerId);
  state.holdFrame = requestAnimationFrame(advanceHold);
}

function cancelHold(force = false) {
  if ((!state.holding && !force) || state.umbrellaOpen) return;
  state.holding = false;
  cancelAnimationFrame(state.holdFrame);
  umbrellaInteraction.classList.remove("is-holding");
  if (!force && state.holdProgress < 100) setStory("还差一点。", "长按，不要松开");
  const start = state.holdProgress;
  const startedAt = performance.now();
  const relax = (now) => {
    if (state.holding || state.umbrellaOpen) return;
    const amount = Math.min(1, (now - startedAt) / 320);
    state.holdProgress = start * (1 - amount);
    umbrellaInteraction.style.setProperty("--hold-progress", `${state.holdProgress * 3.6}deg`);
    updateProgress(state.holdProgress, "撑伞进度");
    if (amount < 1) requestAnimationFrame(relax);
  };
  requestAnimationFrame(relax);
}

function resetAct() {
  if (state.act === 1) {
    state.wake = 0;
    state.wakeComplete = false;
    state.lastActionAt = 0;
    shownLine = actOneLines[0];
    storyLine.querySelector("p").textContent = actOneLines[0].text;
    interactionHint.textContent = actOneLines[0].hint;
    protagonist.classList.remove("is-complete", "is-shaking");
    nextActButton.hidden = true;
    resetButton.hidden = true;
    renderActOne();
    protagonist.focus({ preventScroll: true });
    return;
  }

  state.umbrellaOpen = false;
  state.holdProgress = 0;
  umbrellaInteraction.style.setProperty("--hold-progress", "0deg");
  umbrellaInteraction.classList.remove("is-open", "is-stepping", "is-holding");
  stage.classList.remove("umbrella-is-open");
  umbrellaInteraction.setAttribute("aria-label", "长按撑开主角手边的雨伞");
  resetButton.hidden = true;
  updateProgress(0, "撑伞进度");
  setStory("她站在门口，看着雨落下来。", "长按她手边的伞，不要松开");
  umbrellaInteraction.focus({ preventScroll: true });
}

function decayWake(now) {
  if (state.act === 1 && !state.wakeComplete && state.wake > 0 && now - state.lastActionAt > state.decayDelay) {
    state.wake = Math.max(0, state.wake - .08);
    renderActOne();
  }
  requestAnimationFrame(decayWake);
}

protagonist.addEventListener("click", shakeAwake);
protagonist.addEventListener("animationend", (event) => {
  if (event.animationName === "character-shiver") protagonist.classList.remove("is-shaking");
});
nextActButton.addEventListener("click", () => enterActTwo());
backButton.addEventListener("click", returnToActOne);
resetButton.addEventListener("click", resetAct);

umbrellaInteraction.addEventListener("pointerdown", startHold);
umbrellaInteraction.addEventListener("pointerup", () => cancelHold());
umbrellaInteraction.addEventListener("pointercancel", () => cancelHold());
umbrellaInteraction.addEventListener("lostpointercapture", () => cancelHold());
umbrellaInteraction.addEventListener("contextmenu", (event) => event.preventDefault());
umbrellaInteraction.addEventListener("keydown", (event) => {
  if ((event.code === "Space" || event.code === "Enter") && !event.repeat) startHold(event);
});
umbrellaInteraction.addEventListener("keyup", (event) => {
  if (event.code === "Space" || event.code === "Enter") cancelHold();
});

window.addEventListener("keydown", (event) => {
  if (state.act === 1 && (event.code === "Space" || event.code === "Enter") && document.activeElement !== resetButton && document.activeElement !== nextActButton) {
    event.preventDefault();
    shakeAwake();
  }
});

window.addEventListener("blur", () => cancelHold());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cancelHold();
});

renderActOne();
if (window.location.hash === "#act-2") enterActTwo({ instant: true });
requestAnimationFrame(decayWake);
