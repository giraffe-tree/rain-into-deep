const stage = document.querySelector("#gameStage");
const protagonist = document.querySelector("#protagonist");
const actTwoScene = document.querySelector("#actTwoScene");
const doorCharacter = document.querySelector("#doorCharacter");
const umbrellaInteraction = document.querySelector("#umbrellaInteraction");
const umbrellaControlHint = document.querySelector("#umbrellaControlHint");
const actThreeScene = document.querySelector("#actThreeScene");
const mailboxPrompt = document.querySelector("#mailboxPrompt");
const mailSlot = document.querySelector("#mailSlot");
const resumeCard = document.querySelector("#resumeCard");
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
  lastHoldAnnouncement: -10,
  umbrellaOpen: false,
  resumeSent: false,
  resumeDrag: null,
  resumeReturnTimer: 0,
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
    umbrellaControlHint.textContent = hint;
    storyLine.classList.remove("is-changing");
  }, 150);
}

function updateProgress(value, label) {
  const progress = Math.max(0, Math.min(100, value));
  progressFill.style.width = `${progress}%`;
  const rounded = Math.round(progress);
  const announced = Number(interactionTrack.getAttribute("aria-valuenow"));
  if (rounded === 0 || rounded === 100 || Math.abs(rounded - announced) >= 10) {
    interactionTrack.setAttribute("aria-valuenow", String(rounded));
  }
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
    protagonist.hidden = true;
    protagonist.setAttribute("aria-hidden", "true");
    actThreeScene.setAttribute("aria-hidden", "true");
    resumeCard.tabIndex = -1;
    actTwoScene.setAttribute("aria-hidden", "false");
    umbrellaInteraction.tabIndex = 0;
    protagonist.tabIndex = -1;
    actNumber.textContent = "第二幕";
    actTitle.textContent = "撑伞。";
    actFolio.textContent = "ACT 02 / OPEN UMBRELLA";
    backButton.textContent = "← 返回教室";
    nextActButton.textContent = "回到房间 →";
    nextActButton.hidden = true;
    resetButton.hidden = true;
    backButton.hidden = false;
    updateProgress(0, "撑伞进度");
    setStory("她站在门口，看着雨落下来。", "长按右下角的伞，不要松开");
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
    protagonist.hidden = false;
    protagonist.removeAttribute("aria-hidden");
    protagonist.tabIndex = 0;
    protagonist.focus({ preventScroll: true });
    stage.dataset.act = "1";
    actTwoScene.setAttribute("aria-hidden", "true");
    umbrellaInteraction.tabIndex = -1;
    actNumber.textContent = "第一幕";
    actTitle.textContent = "醒醒。";
    actFolio.textContent = "ACT 01 / WAKE UP";
    backButton.textContent = "← 返回教室";
    nextActButton.textContent = "去门口 →";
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
    }, 620);
  }, 300);
}

function positionResumeAtHome() {
  const x = stage.clientWidth - resumeCard.offsetWidth - stage.clientWidth * .045;
  const y = stage.clientHeight - resumeCard.offsetHeight - stage.clientHeight * .052;
  resumeCard.style.right = "auto";
  resumeCard.style.bottom = "auto";
  resumeCard.style.left = `${Math.round(x)}px`;
  resumeCard.style.top = `${Math.round(y)}px`;
}

function enterActThree({ instant = false } = {}) {
  if (state.act === 3) return;
  state.act = 3;
  state.holding = false;
  cancelAnimationFrame(state.holdFrame);
  if (!instant) stage.classList.add("is-transitioning");

  const switchScene = () => {
    stage.dataset.act = "3";
    protagonist.hidden = true;
    protagonist.setAttribute("aria-hidden", "true");
    protagonist.tabIndex = -1;
    actTwoScene.setAttribute("aria-hidden", "true");
    umbrellaInteraction.tabIndex = -1;
    actThreeScene.setAttribute("aria-hidden", "false");
    resumeCard.tabIndex = state.resumeSent ? -1 : 0;
    actNumber.textContent = "第三幕";
    actTitle.textContent = "投递。";
    actFolio.textContent = "ACT 03 / SEND RESUME";
    backButton.textContent = "← 返回门口";
    backButton.hidden = false;
    nextActButton.hidden = true;
    resetButton.textContent = "取回简历";
    resetButton.hidden = !state.resumeSent;
    updateProgress(state.resumeSent ? 100 : 0, state.resumeSent ? "简历已投递" : "简历投递进度");
    setStory(
      state.resumeSent ? "简历已经寄出。房间重新安静下来。" : "电脑亮着，她还没有按下发送。",
      state.resumeSent ? "已投递，等待回音" : "拖动右下角的简历，把上沿送进邮箱",
    );
    window.history.replaceState(null, "", "#act-3");
    requestAnimationFrame(() => {
      if (!state.resumeSent) positionResumeAtHome();
    });
    window.setTimeout(() => {
      stage.classList.remove("is-transitioning");
      (state.resumeSent ? resetButton : resumeCard).focus({ preventScroll: true });
    }, instant ? 0 : 620);
  };

  window.setTimeout(switchScene, instant ? 0 : 300);
}

function returnToActTwo() {
  state.act = 2;
  state.resumeDrag = null;
  mailSlot.classList.remove("is-target");
  resumeCard.classList.remove("is-dragging");
  stage.classList.add("is-transitioning");
  window.setTimeout(() => {
    stage.dataset.act = "2";
    actThreeScene.setAttribute("aria-hidden", "true");
    resumeCard.tabIndex = -1;
    actTwoScene.setAttribute("aria-hidden", "false");
    umbrellaInteraction.tabIndex = 0;
    actNumber.textContent = "第二幕";
    actTitle.textContent = "撑伞。";
    actFolio.textContent = "ACT 02 / OPEN UMBRELLA";
    backButton.textContent = "← 返回教室";
    backButton.hidden = false;
    nextActButton.textContent = "回到房间 →";
    nextActButton.hidden = !state.umbrellaOpen;
    resetButton.textContent = "再撑一次";
    resetButton.hidden = !state.umbrellaOpen;
    updateProgress(state.umbrellaOpen ? 100 : state.holdProgress, state.umbrellaOpen ? "雨伞已撑开" : "撑伞进度");
    setStory(
      state.umbrellaOpen ? "咔哒——伞面在雨里撑开。" : "她站在门口，看着雨落下来。",
      state.umbrellaOpen ? "回到房间，完成那封邮件" : "长按右下角的伞，不要松开",
    );
    window.history.replaceState(null, "", "#act-2");
    window.setTimeout(() => {
      stage.classList.remove("is-transitioning");
      (state.umbrellaOpen ? nextActButton : umbrellaInteraction).focus({ preventScroll: true });
    }, 620);
  }, 300);
}

function resumeHitsSlot() {
  const resumeRect = resumeCard.getBoundingClientRect();
  const slotRect = mailSlot.getBoundingClientRect();
  const insertionX = resumeRect.left + resumeRect.width / 2;
  const insertionY = resumeRect.top + Math.max(4, resumeRect.height * .035);
  const inset = Math.min(8, slotRect.width * .06);
  const verticalLead = Math.max(18, slotRect.height * 1.45);
  return insertionX >= slotRect.left + inset
    && insertionX <= slotRect.right - inset
    && insertionY >= slotRect.top - verticalLead
    && insertionY <= slotRect.bottom + Math.max(10, slotRect.height * .55);
}

function startResumeDrag(event) {
  if (state.act !== 3 || state.resumeSent || event.button !== 0) return;
  event.preventDefault();
  window.clearTimeout(state.resumeReturnTimer);
  const stageRect = stage.getBoundingClientRect();
  const resumeRect = resumeCard.getBoundingClientRect();
  state.resumeDrag = {
    pointerId: event.pointerId,
    stageRect,
    offsetX: event.clientX - resumeRect.left,
    offsetY: event.clientY - resumeRect.top,
    wasHit: false,
  };
  resumeCard.style.right = "auto";
  resumeCard.style.bottom = "auto";
  resumeCard.style.left = `${Math.round(resumeRect.left - stageRect.left)}px`;
  resumeCard.style.top = `${Math.round(resumeRect.top - stageRect.top)}px`;
  resumeCard.setPointerCapture?.(event.pointerId);
  resumeCard.classList.add("is-dragging");
  resumeCard.setAttribute("aria-grabbed", "true");
  setStory("这是一封还没有寄出的申请。", "拖住简历，把纸张上沿对准邮箱");
}

function moveResume(event) {
  const drag = state.resumeDrag;
  if (!drag || drag.pointerId !== event.pointerId || state.resumeSent) return;
  const maxX = stage.clientWidth - resumeCard.offsetWidth;
  const maxY = stage.clientHeight - resumeCard.offsetHeight;
  const x = Math.min(maxX, Math.max(0, event.clientX - drag.stageRect.left - drag.offsetX));
  const y = Math.min(maxY, Math.max(0, event.clientY - drag.stageRect.top - drag.offsetY));
  resumeCard.style.left = `${Math.round(x)}px`;
  resumeCard.style.top = `${Math.round(y)}px`;
  const hit = resumeHitsSlot();
  mailSlot.classList.toggle("is-target", hit);
  if (hit !== drag.wasHit) {
    drag.wasHit = hit;
    setStory(
      hit ? "邮箱亮了起来。" : "纸张擦过了邮箱边缘。",
      hit ? "对准了，现在松开" : "把简历上沿送进窄缝",
    );
  }
}

function returnResume() {
  state.resumeDrag = null;
  resumeCard.classList.remove("is-dragging");
  resumeCard.setAttribute("aria-grabbed", "false");
  mailSlot.classList.remove("is-target");
  positionResumeAtHome();
  setStory("没有对准，简历回到了手边。", "再试一次：把纸张上沿对准邮箱");
  window.clearTimeout(state.resumeReturnTimer);
  state.resumeReturnTimer = window.setTimeout(() => {
    if (state.act === 3 && !state.resumeSent && !state.resumeDrag) {
      setStory("电脑亮着，她还没有按下发送。", "拖动右下角的简历，把上沿送进邮箱");
    }
  }, 1450);
}

function sendResume(input) {
  if (state.act !== 3 || state.resumeSent) return;
  window.clearTimeout(state.resumeReturnTimer);
  state.resumeSent = true;
  state.resumeDrag = null;
  const stageRect = stage.getBoundingClientRect();
  const slotRect = mailSlot.getBoundingClientRect();
  resumeCard.classList.remove("is-dragging");
  resumeCard.setAttribute("aria-grabbed", "false");
  resumeCard.style.left = `${Math.round(slotRect.left - stageRect.left + slotRect.width / 2 - resumeCard.offsetWidth / 2)}px`;
  resumeCard.style.top = `${Math.round(slotRect.top - stageRect.top + 3)}px`;
  mailSlot.classList.remove("is-target");
  requestAnimationFrame(() => resumeCard.classList.add("is-sent"));
  resumeCard.disabled = true;
  resumeCard.tabIndex = -1;
  actThreeScene.classList.add("is-sent");
  mailboxPrompt.setAttribute("aria-label", "邮箱已收到简历");
  updateProgress(100, "简历已投递");
  setStory("嗒——简历化作附件，滑进邮箱。", input === "keyboard" ? "键盘投递完成，等待回音" : "投递完成，等待回音");
  resetButton.textContent = "取回简历";
  resetButton.hidden = false;
  window.setTimeout(() => resetButton.focus({ preventScroll: true }), 720);
}

function endResumeDrag(event) {
  if (!state.resumeDrag || state.resumeDrag.pointerId !== event.pointerId || state.resumeSent) return;
  const hit = resumeHitsSlot();
  if (hit) sendResume("pointer");
  else returnResume();
}

function resetResume() {
  window.clearTimeout(state.resumeReturnTimer);
  state.resumeSent = false;
  state.resumeDrag = null;
  resumeCard.disabled = false;
  resumeCard.tabIndex = 0;
  resumeCard.classList.remove("is-sent", "is-dragging");
  resumeCard.removeAttribute("aria-grabbed");
  actThreeScene.classList.remove("is-sent");
  mailSlot.classList.remove("is-target");
  mailboxPrompt.removeAttribute("aria-label");
  requestAnimationFrame(positionResumeAtHome);
  resetButton.hidden = true;
  updateProgress(0, "简历投递进度");
  setStory("电脑亮着，她还没有按下发送。", "拖动右下角的简历，把上沿送进邮箱");
  resumeCard.focus({ preventScroll: true });
}

function completeUmbrella() {
  state.holding = false;
  state.holdProgress = 100;
  state.umbrellaOpen = true;
  cancelAnimationFrame(state.holdFrame);
  umbrellaInteraction.classList.remove("is-holding");
  umbrellaInteraction.classList.add("is-complete");
  umbrellaInteraction.setAttribute("aria-pressed", "true");
  umbrellaInteraction.disabled = true;
  doorCharacter.classList.add("is-open");
  stage.classList.add("umbrella-is-open");
  updateProgress(100, "雨伞已撑开");
  umbrellaInteraction.setAttribute("aria-label", "雨伞已经撑开");
  setStory("咔哒——伞面在雨里撑开。", "她终于可以走进雨里");
  resetButton.textContent = "再撑一次";
  resetButton.hidden = false;
  nextActButton.textContent = "回到房间 →";
  nextActButton.hidden = false;
  window.setTimeout(() => doorCharacter.classList.add("is-stepping"), 900);
}

function advanceHold(now) {
  if (!state.holding || state.umbrellaOpen) return;
  state.holdProgress = Math.min(100, ((now - state.holdStartedAt) / state.holdDuration) * 100);
  umbrellaInteraction.style.setProperty("--hold-progress", `${state.holdProgress * 3.6}deg`);
  updateProgress(state.holdProgress, "撑伞进度");
  const announcement = Math.floor(state.holdProgress / 10) * 10;
  if (announcement > state.lastHoldAnnouncement && announcement < 100) {
    state.lastHoldAnnouncement = announcement;
    umbrellaInteraction.setAttribute("aria-label", `长按撑开雨伞，当前进度 ${announcement}%`);
  }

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
    if (amount < 1) {
      requestAnimationFrame(relax);
    } else {
      state.lastHoldAnnouncement = -10;
      umbrellaInteraction.setAttribute("aria-label", "长按右下角的雨伞道具，为主角撑开雨伞");
    }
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

  if (state.act === 3) {
    resetResume();
    return;
  }

  state.umbrellaOpen = false;
  state.holdProgress = 0;
  state.lastHoldAnnouncement = -10;
  umbrellaInteraction.style.setProperty("--hold-progress", "0deg");
  umbrellaInteraction.classList.remove("is-complete", "is-holding");
  umbrellaInteraction.setAttribute("aria-pressed", "false");
  umbrellaInteraction.disabled = false;
  doorCharacter.classList.remove("is-open", "is-stepping");
  stage.classList.remove("umbrella-is-open");
  umbrellaInteraction.setAttribute("aria-label", "长按右下角的雨伞道具，为主角撑开雨伞");
  nextActButton.hidden = true;
  resetButton.hidden = true;
  updateProgress(0, "撑伞进度");
  setStory("她站在门口，看着雨落下来。", "长按右下角的伞，不要松开");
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
nextActButton.addEventListener("click", () => {
  if (state.act === 1) enterActTwo();
  else if (state.act === 2 && state.umbrellaOpen) enterActThree();
});
backButton.addEventListener("click", () => {
  if (state.act === 3) returnToActTwo();
  else returnToActOne();
});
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

resumeCard.addEventListener("pointerdown", startResumeDrag);
resumeCard.addEventListener("pointermove", moveResume);
resumeCard.addEventListener("pointerup", endResumeDrag);
resumeCard.addEventListener("pointercancel", () => {
  if (state.resumeDrag && !state.resumeSent) returnResume();
});
resumeCard.addEventListener("lostpointercapture", () => {
  if (state.resumeDrag && !state.resumeSent) returnResume();
});
resumeCard.addEventListener("contextmenu", (event) => event.preventDefault());
resumeCard.addEventListener("keydown", (event) => {
  if ((event.code === "Enter" || event.code === "Space") && !event.repeat && state.act === 3 && !state.resumeSent) {
    event.preventDefault();
    sendResume("keyboard");
  }
});

window.addEventListener("keydown", (event) => {
  if (state.act === 1 && (event.code === "Space" || event.code === "Enter") && document.activeElement !== resetButton && document.activeElement !== nextActButton) {
    event.preventDefault();
    shakeAwake();
  }
});

window.addEventListener("resize", () => {
  if (state.act === 3 && !state.resumeSent && !state.resumeDrag) positionResumeAtHome();
});
window.addEventListener("blur", () => {
  cancelHold();
  if (state.resumeDrag && !state.resumeSent) returnResume();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelHold();
    if (state.resumeDrag && !state.resumeSent) returnResume();
  }
});

renderActOne();
if (window.location.hash === "#act-3") enterActThree({ instant: true });
else if (window.location.hash === "#act-2") enterActTwo({ instant: true });
requestAnimationFrame(decayWake);
