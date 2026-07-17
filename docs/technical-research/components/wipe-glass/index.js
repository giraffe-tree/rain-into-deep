import { OneDayGameComponent, clamp } from "../core/game-component.js";

const GRID_COLUMNS = 28;
const GRID_ROWS = 15;
const COMPLETE_COVERAGE = 0.56;

const styles = `
  :host { --od-stage-height: 520px; }

  .wipe-stage {
    background: linear-gradient(145deg, #d5dcda, #eee6d9);
  }

  .behind-layer {
    position: absolute;
    z-index: 1;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    background: #a9b8b6;
  }

  slot[name="behind"] {
    display: block;
    width: 100%;
    height: 100%;
  }

  ::slotted(*) {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    user-select: none;
    pointer-events: none;
  }

  .neutral-behind {
    display: block;
    width: 100%;
    height: 100%;
    background:
      linear-gradient(90deg, transparent 49.7%, rgba(244,239,228,.3) 50%, transparent 50.3%),
      linear-gradient(transparent 49.7%, rgba(244,239,228,.3) 50%, transparent 50.3%),
      #9aadaa;
  }

  .glass-panel {
    position: absolute;
    z-index: 8;
    inset: 54px 6% 48px;
    overflow: hidden;
    border: 13px solid #e7ddc9;
    border-radius: 3px;
    outline: 2px solid #4d6262;
    box-shadow: inset 0 0 0 2px rgba(255,255,255,.4), 0 20px 40px rgba(31, 48, 50, .24);
    background: rgba(166, 190, 192, .08);
    cursor: ew-resize;
    touch-action: none;
  }

  .glass-panel::before,
  .glass-panel::after {
    content: "";
    position: absolute;
    z-index: 7;
    pointer-events: none;
    background: #e8deca;
    box-shadow: 0 0 0 2px #536968;
  }

  .glass-panel::before { left: 50%; top: 0; bottom: 0; width: 9px; translate: -50% 0; }
  .glass-panel::after { top: 50%; left: 0; right: 0; height: 9px; translate: 0 -50%; }
  .glass-panel:focus-visible { outline: 4px solid #fff1bd; outline-offset: 5px; }

  canvas {
    position: absolute;
    z-index: 5;
    inset: 0;
    width: 100%;
    height: 100%;
    transition: opacity 500ms ease;
  }

  .glass-panel[data-complete="true"] canvas { opacity: .12; }

  .glass-texture {
    position: absolute;
    z-index: 4;
    inset: 0;
    pointer-events: none;
    opacity: .38;
    background:
      linear-gradient(115deg, rgba(255,255,255,.3), transparent 28% 72%, rgba(255,255,255,.16)),
      repeating-linear-gradient(102deg, transparent 0 48px, rgba(235, 248, 246, .65) 49px 51px, transparent 52px 92px);
    mix-blend-mode: screen;
  }

  .squeegee {
    position: absolute;
    z-index: 10;
    left: var(--wipe-x, 50%);
    top: var(--wipe-y, 64%);
    width: 92px;
    height: 22px;
    translate: -50% -50%;
    border: 2px solid #354b4b;
    border-radius: 12px 12px 4px 4px;
    background: #d9875e;
    box-shadow: inset 0 -5px 0 #b55f47, 0 8px 14px rgba(35, 48, 49, .2);
    pointer-events: none;
    opacity: 0;
    transition: opacity 120ms ease;
  }

  .squeegee::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 17px;
    width: 17px;
    height: 48px;
    translate: -50% 0;
    border: 2px solid #354b4b;
    border-radius: 0 0 8px 8px;
    background: #e3b778;
  }

  .glass-panel[data-active="true"] .squeegee,
  .glass-panel:focus-visible .squeegee { opacity: 1; }

  .wipe-progress {
    position: absolute;
    z-index: 24;
    left: 20px;
    bottom: 17px;
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    padding: 8px 12px;
    border: 1px solid rgba(39, 54, 56, .15);
    border-radius: 999px;
    background: rgba(244, 239, 228, .88);
    font-size: 11px;
    letter-spacing: .05em;
  }

  .wipe-progress::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--od-gold);
    box-shadow: 0 0 0 4px rgba(230, 185, 120, .2);
  }

  .wipe-hint {
    position: absolute;
    z-index: 24;
    right: 20px;
    bottom: 50px;
    margin: 0;
    color: rgba(39, 54, 56, .78);
    font-size: 11px;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;

export class OneDayWipeGlass extends OneDayGameComponent {
  #canvas;
  #panel;
  #context;
  #resizeObserver;
  #pointerId = null;
  #lastPoint = null;
  #strokes = [];
  #coveredCells = new Set();
  #keyboardPoint = { x: .12, y: .22 };

  constructor() {
    super();
    this.mount(`
      <section class="od-stage wipe-stage" aria-label="擦玻璃交互机制">
        <div class="od-hud">
          <p class="od-label">02 · CLEAR THE VIEW</p>
          <p class="od-status" role="status" aria-live="polite">玻璃蒙着水雾</p>
        </div>
        <div class="glass-panel" role="application" tabindex="0" aria-label="左右拖动擦除玻璃水雾，键盘可使用左右方向键" aria-describedby="wipe-help">
          <div class="behind-layer" aria-hidden="true">
            <slot name="behind"><span class="neutral-behind"></span></slot>
          </div>
          <div class="glass-texture" aria-hidden="true"></div>
          <canvas aria-hidden="true"></canvas>
          <span class="squeegee" aria-hidden="true"></span>
        </div>
        <p class="wipe-progress" aria-hidden="true">已擦净 <span>0%</span></p>
        <p class="wipe-hint" id="wipe-help">按住鼠标左右擦拭 · 键盘可用 ← →</p>
        <span class="sr-only live-progress" aria-live="polite"></span>
        <button class="od-reset" type="button">重新起雾</button>
      </section>
    `, styles);

    this.#canvas = this.shadowRoot.querySelector("canvas");
    this.#panel = this.shadowRoot.querySelector(".glass-panel");
    this.#context = this.#canvas.getContext("2d", { alpha: true });

    this.#panel.addEventListener("pointerdown", (event) => this.#onPointerDown(event));
    this.#panel.addEventListener("pointermove", (event) => this.#onPointerMove(event));
    this.#panel.addEventListener("pointerup", (event) => this.#onPointerEnd(event));
    this.#panel.addEventListener("pointercancel", (event) => this.#onPointerEnd(event));
    this.#panel.addEventListener("keydown", (event) => this.#onKeyDown(event));
    this.shadowRoot.querySelector(".od-reset").addEventListener("click", () => this.reset());
  }

  connectedCallback() {
    if (typeof ResizeObserver === "function") {
      this.#resizeObserver = new ResizeObserver(() => this.#resizeCanvas());
      this.#resizeObserver.observe(this.#panel);
    } else {
      this.#resizeCanvas();
      window.addEventListener("resize", this.#resizeCanvasBound);
    }
  }

  disconnectedCallback() {
    this.#resizeObserver?.disconnect();
    window.removeEventListener("resize", this.#resizeCanvasBound);
  }

  #resizeCanvasBound = () => this.#resizeCanvas();

  #resizeCanvas() {
    const { width, height } = this.#panel.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.#canvas.width = Math.round(width * ratio);
    this.#canvas.height = Math.round(height * ratio);
    this.#canvas.style.width = `${width}px`;
    this.#canvas.style.height = `${height}px`;
    this.#context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.#paintFog(width, height);
    for (const stroke of this.#strokes) {
      this.#eraseStroke(stroke.x1 * width, stroke.y1 * height, stroke.x2 * width, stroke.y2 * height, false);
    }
  }

  #paintFog(width, height) {
    const ctx = this.#context;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    const fog = ctx.createLinearGradient(0, 0, width, height);
    fog.addColorStop(0, "rgba(225, 235, 229, .86)");
    fog.addColorStop(.52, "rgba(194, 211, 209, .91)");
    fog.addColorStop(1, "rgba(231, 224, 204, .83)");
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(255, 255, 255, .3)";
    for (let x = 34; x < width; x += 79) {
      const y = 28 + ((x * 37) % Math.max(42, height - 70));
      ctx.beginPath();
      ctx.ellipse(x, y, 2.2, 8, .12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  #pointFromEvent(event) {
    const rect = this.#panel.getBoundingClientRect();
    return { x: clamp(event.clientX - rect.left, 0, rect.width), y: clamp(event.clientY - rect.top, 0, rect.height) };
  }

  #onPointerDown(event) {
    if (this.hasAttribute("disabled") || this.isComplete || event.button !== 0) return;
    this.#pointerId = event.pointerId;
    this.#lastPoint = this.#pointFromEvent(event);
    this.#panel.setPointerCapture(event.pointerId);
    this.#panel.dataset.active = "true";
    this.#moveTool(this.#lastPoint.x, this.#lastPoint.y);
  }

  #onPointerMove(event) {
    if (event.pointerId !== this.#pointerId || !this.#lastPoint || this.isComplete) return;
    const point = this.#pointFromEvent(event);
    const dx = point.x - this.#lastPoint.x;
    const dy = point.y - this.#lastPoint.y;
    this.#moveTool(point.x, point.y);
    if (Math.abs(dx) >= Math.max(2, Math.abs(dy) * .7)) {
      this.#recordStroke(this.#lastPoint, point);
    }
    this.#lastPoint = point;
  }

  #onPointerEnd(event) {
    if (event.pointerId !== this.#pointerId) return;
    this.#pointerId = null;
    this.#lastPoint = null;
    this.#panel.dataset.active = "false";
  }

  #onKeyDown(event) {
    if (this.hasAttribute("disabled") || this.isComplete || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const from = { ...this.#keyboardPoint };
    let nextX = from.x + direction * .16;
    let nextY = from.y;

    if (nextX > .95 || nextX < .05) {
      nextY += .14;
      if (nextY > .9) nextY = .14;
      nextX = direction > 0 ? .06 : .94;
    }

    this.#keyboardPoint = { x: clamp(nextX, .05, .95), y: nextY };
    const { width, height } = this.#panel.getBoundingClientRect();
    const start = { x: from.x * width, y: from.y * height };
    const end = { x: this.#keyboardPoint.x * width, y: this.#keyboardPoint.y * height };
    if (Math.abs(end.y - start.y) > height * .08) {
      start.x = direction > 0 ? 0 : width;
      start.y = end.y;
    }
    this.#panel.dataset.active = "true";
    this.#moveTool(end.x, end.y);
    this.#recordStroke(start, end);
    window.setTimeout(() => { if (this.#pointerId === null) this.#panel.dataset.active = "false"; }, 120);
  }

  #recordStroke(start, end) {
    const { width, height } = this.#panel.getBoundingClientRect();
    if (!width || !height) return;
    this.#strokes.push({ x1: start.x / width, y1: start.y / height, x2: end.x / width, y2: end.y / height });
    this.#eraseStroke(start.x, start.y, end.x, end.y, true);
    this.#markCoverage(start, end, width, height);
  }

  #eraseStroke(x1, y1, x2, y2, soften) {
    const { width, height } = this.#panel.getBoundingClientRect();
    const brush = clamp(Math.min(width, height) * .15, 42, 66);
    const ctx = this.#context;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = brush;
    ctx.globalAlpha = soften ? .88 : .88;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  #markCoverage(start, end, width, height) {
    const distance = Math.hypot(end.x - start.x, end.y - start.y);
    const samples = Math.max(1, Math.ceil(distance / 12));
    const radiusX = 1;
    const radiusY = 1;
    for (let sample = 0; sample <= samples; sample += 1) {
      const t = sample / samples;
      const column = Math.floor(((start.x + (end.x - start.x) * t) / width) * GRID_COLUMNS);
      const row = Math.floor(((start.y + (end.y - start.y) * t) / height) * GRID_ROWS);
      for (let y = row - radiusY; y <= row + radiusY; y += 1) {
        for (let x = column - radiusX; x <= column + radiusX; x += 1) {
          if (x >= 0 && x < GRID_COLUMNS && y >= 0 && y < GRID_ROWS) this.#coveredCells.add(`${x}:${y}`);
        }
      }
    }
    const coverage = this.#coveredCells.size / (GRID_COLUMNS * GRID_ROWS);
    this.setProgress(coverage / COMPLETE_COVERAGE, {
      component: "wipe-glass",
      coverage: Math.min(coverage, COMPLETE_COVERAGE),
      strokes: this.#strokes.length,
    });
    this.#render();
  }

  #moveTool(x, y) {
    const { width, height } = this.#panel.getBoundingClientRect();
    this.#panel.style.setProperty("--wipe-x", `${(x / width) * 100}%`);
    this.#panel.style.setProperty("--wipe-y", `${(y / height) * 100}%`);
  }

  #render() {
    const percentage = Math.round(this.progress * 100);
    const status = this.shadowRoot.querySelector(".od-status");
    this.#panel.dataset.complete = String(this.isComplete);
    this.#panel.setAttribute("aria-label", this.isComplete ? "玻璃已经擦干净" : `左右擦除玻璃水雾，当前完成 ${percentage}%`);
    this.shadowRoot.querySelector(".wipe-progress span").textContent = `${percentage}%`;
    status.textContent = this.isComplete ? "玻璃后方清晰了" : this.progress > .65 ? "快看清了" : this.progress > .15 ? "雾气正在散开" : "玻璃蒙着水雾";
    status.dataset.complete = String(this.isComplete);
    const announced = Math.floor(percentage / 25) * 25;
    this.shadowRoot.querySelector(".live-progress").textContent = this.isComplete ? "玻璃擦拭完成" : announced ? `玻璃已擦净 ${announced}%` : "";
  }

  reset() {
    this.#pointerId = null;
    this.#lastPoint = null;
    this.#strokes = [];
    this.#coveredCells.clear();
    this.#keyboardPoint = { x: .12, y: .22 };
    this.resetState({ component: "wipe-glass" });
    this.#panel.dataset.active = "false";
    this.#resizeCanvas();
    this.#render();
    this.#panel.focus({ preventScroll: true });
  }
}

if (!customElements.get("one-day-wipe-glass")) {
  customElements.define("one-day-wipe-glass", OneDayWipeGlass);
}
