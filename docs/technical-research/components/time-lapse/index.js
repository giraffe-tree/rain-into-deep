import { OneDayGameComponent, clamp } from "../core/game-component.js";

const TOTAL_DEGREES = 720;
const KEYBOARD_STEP = 15;
const START_HOUR = 6;

const styles = `
  :host {
    --od-stage-height: 520px;
    --od-clock-size: 330px;
    --od-clock-number-radius: -122px;
    --od-clock-hand-length: 109px;
    --od-time-surface: transparent;
    --od-time-panel: #f4efe4;
    --od-time-face: #f7f1e5;
    --od-time-ink: #334846;
    --od-time-muted: #768582;
    --od-time-bezel: #526a66;
    --od-time-hand: #ca7052;
    --od-time-progress: #d59a68;
    --od-time-dawn: #e9bb86;
    --od-time-day: #91b6b6;
    --od-time-dusk: #cf795d;
    --od-time-night: #465c6b;
  }

  .time-stage {
    display: grid;
    place-items: center;
    min-height: 520px;
    border-color: transparent;
    background: var(--od-time-surface);
  }

  .clock-component {
    position: relative;
    z-index: 5;
    display: grid;
    place-items: center;
    width: 100%;
    min-height: 420px;
    padding: 46px 40px 30px;
  }

  .clock-wrap {
    position: relative;
    width: calc(var(--od-clock-size) + 34px);
    height: calc(var(--od-clock-size) + 34px);
  }

  .period-ring,
  .elapsed-ring {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 7px), #000 calc(100% - 6px));
    mask: radial-gradient(farthest-side, transparent calc(100% - 7px), #000 calc(100% - 6px));
    pointer-events: none;
  }

  .period-ring {
    opacity: .43;
    background: conic-gradient(
      from 0deg,
      var(--od-time-dawn) 0deg 30deg,
      var(--od-time-day) 30deg 180deg,
      var(--od-time-dusk) 180deg 225deg,
      var(--od-time-night) 225deg 360deg
    );
  }

  .elapsed-ring {
    z-index: 2;
    background: conic-gradient(var(--od-time-progress) 0deg var(--elapsed-angle, 0deg), transparent var(--elapsed-angle, 0deg) 360deg);
  }

  .day-marker {
    position: absolute;
    z-index: 4;
    inset: 0;
    border-radius: 50%;
    transform: rotate(var(--day-angle, 0deg));
    pointer-events: none;
  }

  .day-marker::before {
    content: "";
    position: absolute;
    left: 50%;
    top: -4px;
    width: 10px;
    height: 10px;
    border: 3px solid var(--od-time-panel);
    border-radius: 50%;
    background: var(--phase-color, var(--od-time-dawn));
    box-shadow: 0 2px 8px rgba(42, 57, 56, .24);
    transform: translateX(-50%);
  }

  .bezel {
    position: absolute;
    z-index: 3;
    inset: 17px;
    padding: 10px;
    border-radius: 50%;
    background: var(--od-time-bezel);
    box-shadow: 0 16px 35px rgba(42, 57, 56, .23), inset 0 0 0 1px rgba(255, 255, 255, .18);
  }

  .clock {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    color: var(--od-time-ink);
    border: 1px solid rgba(38, 54, 55, .2);
    border-radius: 50%;
    outline: 0;
    background:
      repeating-conic-gradient(from -1deg, rgba(51, 72, 70, .56) 0deg 1.5deg, transparent 1.5deg 30deg),
      var(--od-time-face);
    box-shadow: inset 0 0 42px rgba(72, 83, 76, .1);
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  .clock::before {
    content: "";
    position: absolute;
    z-index: 1;
    inset: 21px;
    border: 1px solid rgba(51, 72, 70, .1);
    border-radius: 50%;
    background: var(--od-time-face);
    pointer-events: none;
  }

  .clock:hover { filter: brightness(1.015); }
  .clock:active { cursor: grabbing; }
  .clock:focus-visible { box-shadow: 0 0 0 4px color-mix(in srgb, var(--od-time-progress) 42%, transparent), inset 0 0 42px rgba(72, 83, 76, .1); }
  .clock[aria-disabled="true"] { cursor: default; }

  .number {
    position: absolute;
    z-index: 3;
    left: 50%;
    top: 50%;
    font: 600 13px/1 ui-serif, Georgia, serif;
    transform: translate(-50%, -50%) rotate(var(--angle)) translateY(var(--od-clock-number-radius)) rotate(calc(var(--angle) * -1));
    pointer-events: none;
  }

  .hand {
    position: absolute;
    z-index: 5;
    left: calc(50% - 2px);
    bottom: 50%;
    width: 4px;
    height: var(--od-clock-hand-length);
    border-radius: 5px 5px 1px 1px;
    background: var(--od-time-hand);
    box-shadow: 0 1px 5px color-mix(in srgb, var(--od-time-hand) 35%, transparent);
    transform: rotate(var(--hand-angle, 0deg));
    transform-origin: 50% 100%;
    pointer-events: none;
  }

  .pin {
    position: absolute;
    z-index: 6;
    left: 50%;
    top: 50%;
    width: 17px;
    height: 17px;
    border: 5px solid var(--od-time-hand);
    border-radius: 50%;
    background: var(--od-time-face);
    transform: translate(-50%, -50%);
    pointer-events: none;
  }

  .readout {
    position: absolute;
    z-index: 4;
    left: 50%;
    top: 50%;
    width: 155px;
    margin-top: 58px;
    color: var(--od-time-ink);
    text-align: center;
    transform: translateX(-50%);
    pointer-events: none;
  }

  .readout strong,
  .readout span { display: block; }
  .readout strong { font: 500 29px/1 ui-serif, Georgia, serif; letter-spacing: .03em; }
  .readout span { margin-top: 5px; color: var(--phase-color, var(--od-time-dawn)); font-size: 9px; font-weight: 700; letter-spacing: .16em; }

  .turn-progress {
    position: absolute;
    z-index: 7;
    left: 50%;
    bottom: 38px;
    display: flex;
    gap: 7px;
    transform: translateX(-50%);
    pointer-events: none;
  }

  .turn-progress i {
    width: 44px;
    height: 3px;
    background: rgba(51, 72, 70, .14);
    transition: background-color 160ms ease;
  }

  .turn-progress i[data-filled="true"] { background: var(--od-time-progress); }

  .interaction-hint {
    position: absolute;
    z-index: 7;
    left: 50%;
    bottom: -19px;
    margin: 0;
    color: var(--od-time-muted);
    white-space: nowrap;
    font-size: 9px;
    letter-spacing: .08em;
    transform: translateX(-50%);
    pointer-events: none;
  }

  .od-reset { color: var(--od-time-muted); }
  .od-reset:hover, .od-reset:focus-visible { color: var(--od-time-ink); }

  @media (prefers-reduced-motion: reduce) {
    .turn-progress i { transition: none; }
  }
`;

const markup = `
  <section class="od-stage time-stage" aria-label="转动时钟模拟一天流逝">
    <div class="od-hud">
      <p class="od-label">TIME OBJECT · 24 HOURS</p>
      <p class="od-status" aria-live="polite">绕表盘转动两圈</p>
    </div>

    <div class="clock-component">
      <div class="clock-wrap">
        <div class="period-ring" aria-hidden="true"></div>
        <div class="elapsed-ring" aria-hidden="true"></div>
        <div class="day-marker" aria-hidden="true"></div>
        <div class="bezel">
          <div class="clock" role="slider" tabindex="0" aria-label="时间流逝表盘" aria-valuemin="0" aria-valuemax="24" aria-valuenow="0" aria-valuetext="已过去 0 小时，当前 06:00">
            <span class="number" style="--angle:0deg">12</span>
            <span class="number" style="--angle:90deg">3</span>
            <span class="number" style="--angle:180deg">6</span>
            <span class="number" style="--angle:270deg">9</span>
            <div class="hand" aria-hidden="true"></div>
            <div class="pin" aria-hidden="true"></div>
            <div class="readout" aria-hidden="true"><strong>06:00</strong><span>清晨</span></div>
            <div class="turn-progress" aria-label="两圈完成进度"><i></i><i></i></div>
          </div>
        </div>
        <p class="interaction-hint">沿圆周拖动 · 方向键每次 30 分钟</p>
      </div>
    </div>

    <button class="od-reset" type="button">回到清晨</button>
  </section>
`;

function dayPhase(hour, isComplete) {
  if (isComplete) return "第二天 · 清晨";
  if (hour < 8) return "清晨";
  if (hour < 18) return "白昼";
  if (hour < 21) return "傍晚";
  return "夜晚";
}

function phaseColor(hour) {
  if (hour < 8) return "var(--od-time-dawn)";
  if (hour < 18) return "var(--od-time-day)";
  if (hour < 21) return "var(--od-time-dusk)";
  return "var(--od-time-night)";
}

function formatTime(totalDegrees) {
  const elapsedHours = totalDegrees / 30;
  const rawHour = (START_HOUR + elapsedHours) % 24;
  const hour = Math.floor(rawHour);
  const minutes = Math.round((rawHour - hour) * 60 / 5) * 5;
  const normalizedHour = minutes === 60 ? (hour + 1) % 24 : hour;
  const normalizedMinutes = minutes === 60 ? 0 : minutes;
  return `${String(normalizedHour).padStart(2, "0")}:${String(normalizedMinutes).padStart(2, "0")}`;
}

export class OneDayTimeLapse extends OneDayGameComponent {
  static observedAttributes = ["disabled"];

  #degrees = 0;
  #previousAngle = null;
  #pointerId = null;
  #completed = false;
  #listeners = null;

  constructor() {
    super();
    this.mount(markup, styles);
    this.#render();
  }

  connectedCallback() {
    if (this.#listeners) return;
    this.#listeners = new AbortController();
    const { signal } = this.#listeners;
    const clock = this.shadowRoot.querySelector(".clock");
    clock.addEventListener("pointerdown", this.#onPointerDown, { signal });
    clock.addEventListener("pointermove", this.#onPointerMove, { signal });
    clock.addEventListener("pointerup", this.#onPointerEnd, { signal });
    clock.addEventListener("pointercancel", this.#onPointerEnd, { signal });
    clock.addEventListener("keydown", this.#onKeyDown, { signal });
    this.shadowRoot.querySelector(".od-reset").addEventListener("click", () => this.reset(), { signal });
    this.#syncDisabled();
  }

  disconnectedCallback() {
    this.#listeners?.abort();
    this.#listeners = null;
    this.#pointerId = null;
    this.#previousAngle = null;
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "disabled" && oldValue !== newValue) this.#syncDisabled();
  }

  reset() {
    this.#releasePointer();
    this.#degrees = 0;
    this.#completed = false;
    this.#render();
    this.resetState({ component: "time-lapse" });
  }

  #syncDisabled() {
    const disabled = this.hasAttribute("disabled");
    const clock = this.shadowRoot.querySelector(".clock");
    const reset = this.shadowRoot.querySelector(".od-reset");
    if (clock) clock.setAttribute("aria-disabled", String(disabled));
    if (reset) reset.disabled = disabled;
  }

  #onPointerDown = (event) => {
    if (this.hasAttribute("disabled") || this.#completed || event.button !== 0) return;
    const clock = event.currentTarget;
    this.#pointerId = event.pointerId;
    this.#previousAngle = this.#angleFromPoint(event.clientX, event.clientY);
    clock.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  #onPointerMove = (event) => {
    if (event.pointerId !== this.#pointerId || this.hasAttribute("disabled") || this.#completed) return;
    const angle = this.#angleFromPoint(event.clientX, event.clientY);
    if (angle === null) return;
    if (this.#previousAngle === null) {
      this.#previousAngle = angle;
      return;
    }
    let delta = angle - this.#previousAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    this.#previousAngle = angle;
    this.#applyDegrees(this.#degrees + delta, "pointer");
  };

  #onPointerEnd = (event) => {
    if (event.pointerId !== this.#pointerId) return;
    this.#releasePointer();
  };

  #onKeyDown = (event) => {
    if (this.hasAttribute("disabled") || this.#completed) return;
    let delta = 0;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") delta = KEYBOARD_STEP;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") delta = -KEYBOARD_STEP;
    if (delta === 0) return;
    event.preventDefault();
    this.#applyDegrees(this.#degrees + delta, "keyboard");
  };

  #releasePointer() {
    const clock = this.shadowRoot.querySelector(".clock");
    if (this.#pointerId !== null && clock?.hasPointerCapture(this.#pointerId)) {
      clock.releasePointerCapture(this.#pointerId);
    }
    this.#pointerId = null;
    this.#previousAngle = null;
  }

  #angleFromPoint(clientX, clientY) {
    const rect = this.shadowRoot.querySelector(".clock").getBoundingClientRect();
    const offsetX = clientX - (rect.left + rect.width / 2);
    const offsetY = clientY - (rect.top + rect.height / 2);
    if (Math.hypot(offsetX, offsetY) < rect.width * 0.13) return null;
    return Math.atan2(offsetY, offsetX) * 180 / Math.PI + 90;
  }

  #applyDegrees(value, source) {
    const next = clamp(value, 0, TOTAL_DEGREES);
    if (Math.abs(next - this.#degrees) < 0.01) return;
    this.#degrees = next;
    if (next >= TOTAL_DEGREES) {
      this.#completed = true;
      this.#releasePointer();
    }
    this.#render();
    const elapsedHours = next / 30;
    this.setProgress(next / TOTAL_DEGREES, {
      component: "time-lapse",
      source,
      degrees: Number(next.toFixed(2)),
      elapsedHours: Number(elapsedHours.toFixed(2)),
      turns: Number((next / 360).toFixed(3)),
      time: formatTime(next),
    });
  }

  #render() {
    const stage = this.shadowRoot.querySelector(".time-stage");
    const clock = this.shadowRoot.querySelector(".clock");
    const status = this.shadowRoot.querySelector(".od-status");
    const [firstTurn, secondTurn] = this.shadowRoot.querySelectorAll(".turn-progress i");
    const progress = this.#degrees / TOTAL_DEGREES;
    const elapsedHours = this.#degrees / 30;
    const hour = (START_HOUR + elapsedHours) % 24;
    const time = formatTime(this.#degrees);

    stage.style.setProperty("--hand-angle", `${this.#degrees}deg`);
    stage.style.setProperty("--day-angle", `${progress * 360}deg`);
    stage.style.setProperty("--elapsed-angle", `${progress * 360}deg`);
    stage.style.setProperty("--phase-color", phaseColor(hour));
    clock.setAttribute("aria-valuenow", elapsedHours.toFixed(1));
    clock.setAttribute("aria-valuetext", `已过去 ${elapsedHours.toFixed(1)} 小时，当前 ${time}`);
    this.shadowRoot.querySelector(".readout strong").textContent = time;
    this.shadowRoot.querySelector(".readout span").textContent = dayPhase(hour, this.#completed);
    firstTurn.dataset.filled = String(this.#degrees >= 360);
    secondTurn.dataset.filled = String(this.#degrees >= TOTAL_DEGREES);
    status.dataset.complete = String(this.#completed);
    status.textContent = this.#completed
      ? "完成 · 明天清晨"
      : this.#degrees === 0
        ? "绕表盘转动两圈"
        : `已过去 ${elapsedHours.toFixed(1)} 小时`;
  }
}

if (!customElements.get("one-day-time-lapse")) {
  customElements.define("one-day-time-lapse", OneDayTimeLapse);
}
