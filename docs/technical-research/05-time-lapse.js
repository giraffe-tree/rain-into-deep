const timeScene = document.querySelector("#timeScene");
const clock = document.querySelector("#clock");
const timeText = document.querySelector("#timeText");
const timePhase = document.querySelector("#timePhase");
const timeStatus = document.querySelector("#timeStatus");
const resetTime = document.querySelector("#resetTime");
const turnIndicators = [...document.querySelectorAll(".turn-count i")];

let totalDegrees = 0;
let previousAngle = null;
let rotating = false;

const skyStops = [
  { p: 0, top: [107, 126, 130], bottom: [220, 166, 120] },
  { p: 0.25, top: [86, 142, 169], bottom: [200, 218, 211] },
  { p: 0.5, top: [74, 76, 101], bottom: [224, 120, 86] },
  { p: 0.75, top: [20, 35, 52], bottom: [47, 55, 69] },
  { p: 1, top: [107, 126, 130], bottom: [220, 166, 120] },
];

function mix(a, b, amount) { return Math.round(a + (b - a) * amount); }
function rgb(values) { return `rgb(${values.join(", ")})`; }

function skyAt(progress) {
  const nextIndex = Math.min(skyStops.length - 1, skyStops.findIndex((stop) => stop.p >= progress));
  const next = skyStops[nextIndex];
  const previous = skyStops[Math.max(0, nextIndex - 1)];
  const amount = next.p === previous.p ? 0 : (progress - previous.p) / (next.p - previous.p);
  return {
    top: previous.top.map((value, index) => mix(value, next.top[index], amount)),
    bottom: previous.bottom.map((value, index) => mix(value, next.bottom[index], amount)),
  };
}

function phaseFor(hour) {
  if (hour < 8) return "清晨";
  if (hour < 12) return "上午";
  if (hour < 14) return "正午";
  if (hour < 18) return "下午";
  if (hour < 21) return "傍晚";
  return "深夜";
}

function renderTime() {
  const progress = totalDegrees / 720;
  const absoluteHours = 6 + progress * 24;
  const hour = absoluteHours % 24;
  const displayHour = Math.floor(hour);
  const minutes = Math.floor((hour - displayHour) * 60 / 5) * 5;
  const sky = skyAt(progress);
  const arc = Math.abs(Math.sin(progress * Math.PI * 2));
  const lights = hour >= 18.5 || hour < 6.5 ? 0.92 : hour >= 17.5 ? 0.45 : 0.08;

  timeScene.style.setProperty("--day-progress", progress.toFixed(4));
  timeScene.style.setProperty("--sky-top", rgb(sky.top));
  timeScene.style.setProperty("--sky-bottom", rgb(sky.bottom));
  timeScene.style.setProperty("--orb-x", `${6 + progress * 88}%`);
  timeScene.style.setProperty("--orb-y", `${78 - arc * 58}%`);
  timeScene.style.setProperty("--orb", progress < 0.5 ? "#ffd39d" : "#d7dfd8");
  timeScene.style.setProperty("--lights", lights.toFixed(2));
  clock.style.setProperty("--hand-angle", `${totalDegrees}deg`);
  clock.setAttribute("aria-valuenow", (progress * 24).toFixed(1));
  timeText.textContent = `${String(displayHour).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  timePhase.textContent = totalDegrees >= 720 ? "第二天 · 清晨" : phaseFor(hour);

  turnIndicators[0].classList.toggle("is-filled", totalDegrees >= 360);
  turnIndicators[1].classList.toggle("is-filled", totalDegrees >= 720);
  if (totalDegrees >= 720) {
    timeStatus.textContent = "完成：一整天已经过去";
    timeStatus.dataset.state = "done";
  } else {
    delete timeStatus.dataset.state;
    timeStatus.textContent = totalDegrees === 0 ? "按住表盘，顺时针转动" : `已转动 ${(totalDegrees / 360).toFixed(1)} 圈`;
  }
}

function angleFromEvent(event) {
  const rect = clock.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  return Math.atan2(event.clientY - centerY, event.clientX - centerX) * 180 / Math.PI + 90;
}

function reset() {
  totalDegrees = 0;
  previousAngle = null;
  rotating = false;
  renderTime();
}

clock.addEventListener("pointerdown", (event) => {
  rotating = true;
  previousAngle = angleFromEvent(event);
  clock.setPointerCapture(event.pointerId);
});

clock.addEventListener("pointermove", (event) => {
  if (!rotating || previousAngle === null) return;
  const angle = angleFromEvent(event);
  let delta = angle - previousAngle;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  totalDegrees = Math.max(0, Math.min(720, totalDegrees + delta));
  previousAngle = angle;
  renderTime();
});

function stopRotation() { rotating = false; previousAngle = null; }
clock.addEventListener("pointerup", stopRotation);
clock.addEventListener("pointercancel", stopRotation);
clock.addEventListener("keydown", (event) => {
  if (event.code === "ArrowRight" || event.code === "ArrowUp") totalDegrees = Math.min(720, totalDegrees + 15);
  else if (event.code === "ArrowLeft" || event.code === "ArrowDown") totalDegrees = Math.max(0, totalDegrees - 15);
  else return;
  event.preventDefault();
  renderTime();
});
resetTime.addEventListener("click", reset);
renderTime();
