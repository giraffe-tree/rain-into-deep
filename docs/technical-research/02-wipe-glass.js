const canvas = document.querySelector("#fogCanvas");
const context = canvas.getContext("2d");
const glassView = document.querySelector("#glassView");
const glassStatus = document.querySelector("#glassStatus");
const resetGlass = document.querySelector("#resetGlass");

const gridColumns = 36;
const gridRows = 14;
let cleared = new Set();
let drawing = false;
let lastPoint = null;
let movedHorizontally = false;
let dpr = 1;

function fillFog() {
  const width = canvas.width;
  const height = canvas.height;
  context.globalCompositeOperation = "source-over";
  const fog = context.createLinearGradient(0, 0, width, height);
  fog.addColorStop(0, "rgba(226, 229, 220, 0.96)");
  fog.addColorStop(0.5, "rgba(182, 196, 190, 0.92)");
  fog.addColorStop(1, "rgba(224, 220, 207, 0.94)");
  context.fillStyle = fog;
  context.fillRect(0, 0, width, height);
  context.fillStyle = "rgba(255, 255, 255, 0.24)";
  for (let index = 0; index < 70; index += 1) {
    const x = ((index * 83) % 997) / 997 * width;
    const y = ((index * 47) % 619) / 619 * height;
    const radius = (3 + (index % 7)) * dpr;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  fillFog();
  cleared = new Set();
  renderProgress();
}

function pointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * dpr, y: (event.clientY - rect.top) * dpr };
}

function markGrid(point, radius) {
  const cellWidth = canvas.width / gridColumns;
  const cellHeight = canvas.height / gridRows;
  const startColumn = Math.max(0, Math.floor((point.x - radius) / cellWidth));
  const endColumn = Math.min(gridColumns - 1, Math.floor((point.x + radius) / cellWidth));
  const startRow = Math.max(0, Math.floor((point.y - radius) / cellHeight));
  const endRow = Math.min(gridRows - 1, Math.floor((point.y + radius) / cellHeight));

  for (let row = startRow; row <= endRow; row += 1) {
    for (let column = startColumn; column <= endColumn; column += 1) {
      const centerX = (column + 0.5) * cellWidth;
      const centerY = (row + 0.5) * cellHeight;
      if (Math.hypot(centerX - point.x, centerY - point.y) <= radius) cleared.add(`${column}:${row}`);
    }
  }
}

function eraseBetween(from, to) {
  const radius = 54 * dpr;
  context.globalCompositeOperation = "destination-out";
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = radius * 1.65;
  context.beginPath();
  context.moveTo(from.x, from.y);
  context.lineTo(to.x, to.y);
  context.stroke();

  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.max(1, Math.ceil(distance / (radius * 0.45)));
  for (let step = 0; step <= steps; step += 1) {
    markGrid({ x: from.x + (to.x - from.x) * step / steps, y: from.y + (to.y - from.y) * step / steps }, radius * 0.75);
  }
  renderProgress();
}

function renderProgress() {
  const raw = cleared.size / (gridColumns * gridRows);
  const progress = Math.min(100, Math.round(raw / 0.58 * 100));
  glassStatus.textContent = progress >= 100 ? "玻璃已擦清：远方出现了" : `清晰度 ${progress}%`;
  if (progress >= 100) glassStatus.dataset.state = "done";
  else delete glassStatus.dataset.state;
}

function reset() {
  cleared = new Set();
  glassView.classList.remove("has-started");
  fillFog();
  renderProgress();
}

canvas.addEventListener("pointerdown", (event) => {
  drawing = true;
  movedHorizontally = false;
  lastPoint = pointFromEvent(event);
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (!drawing || !lastPoint) return;
  const point = pointFromEvent(event);
  const dx = Math.abs(point.x - lastPoint.x);
  const dy = Math.abs(point.y - lastPoint.y);
  if (dx > dy * 0.55 && dx > 2 * dpr) {
    movedHorizontally = true;
    glassView.classList.add("has-started");
    eraseBetween(lastPoint, point);
  }
  lastPoint = point;
});

function stopDrawing() { drawing = false; lastPoint = null; movedHorizontally = false; }
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
resetGlass.addEventListener("click", reset);
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
