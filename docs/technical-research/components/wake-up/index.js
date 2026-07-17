import { OneDayGameComponent } from "../core/game-component.js";

const styles = `
  :host { --od-stage-height: 520px; }

  .wake-stage {
    background:
      radial-gradient(circle at 50% 48%, rgba(255, 246, 211, .76) 0 12%, transparent 38%),
      linear-gradient(145deg, #d4dcda, #eee6d8);
  }

  .wake-stage::before {
    content: "";
    position: absolute;
    inset: 13% 17%;
    border: 1px dashed rgba(61, 86, 83, .22);
    border-radius: 50%;
    scale: var(--wake-scale, .84);
    opacity: var(--wake-ring-opacity, .28);
    pointer-events: none;
    transition: scale 180ms ease, opacity 180ms ease;
  }

  .wake-target {
    position: absolute;
    z-index: 10;
    left: 50%;
    top: 49%;
    width: min(36%, 340px);
    height: 61%;
    translate: -50% -50%;
    transform: translateY(var(--wake-offset, 10px));
    padding: 0;
    border: 0;
    border-radius: 32px;
    color: inherit;
    background: transparent;
    cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28'%3E%3Ccircle cx='14' cy='14' r='11' fill='%23f4efe4' stroke='%233d5653' stroke-width='2'/%3E%3Cpath d='M9 14h10M14 9v10' stroke='%233d5653' stroke-width='2'/%3E%3C/svg%3E") 14 14, pointer;
    transition: transform 180ms ease;
    -webkit-tap-highlight-color: transparent;
  }

  .wake-target:focus-visible { outline: 3px solid #fff3c9; outline-offset: 6px; }
  .wake-target.is-tapped { animation: wake-nudge 170ms ease-out; }

  .wake-target[data-awake="true"] {
    transform: translateY(-14px) scale(1.03);
    cursor: default;
  }

  slot[name="target"] {
    display: grid;
    width: 100%;
    height: 100%;
    place-items: center;
  }

  ::slotted(*) {
    display: block;
    width: 100%;
    height: 100%;
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    user-select: none;
    pointer-events: none;
  }

  .neutral-target {
    display: grid;
    width: 230px;
    max-width: 82%;
    aspect-ratio: 1;
    place-items: center;
    border: 3px solid #405957;
    border-radius: 50%;
    color: #405957;
    background:
      radial-gradient(circle, #f5eedf 0 20%, transparent 21% 42%, rgba(255,255,255,.45) 43% 45%, transparent 46%),
      #aebfb7;
    box-shadow: inset 0 0 0 12px rgba(244,239,228,.33), 0 18px 35px rgba(39,54,56,.18);
    font-size: 12px;
    font-weight: 700;
    letter-spacing: .18em;
  }

  .wake-target[data-awake="true"] .neutral-target {
    color: #f4efe4;
    background: var(--od-moss-dark);
  }

  .pulse-ring {
    position: absolute;
    z-index: 8;
    left: 50%;
    top: 49%;
    width: 96px;
    aspect-ratio: 1;
    translate: -50% -50%;
    border: 2px solid rgba(255, 243, 201, .9);
    border-radius: 50%;
    opacity: 0;
    pointer-events: none;
  }

  .pulse-ring.is-active { animation: wake-ring 320ms ease-out; }

  .wake-meter {
    position: absolute;
    z-index: 24;
    left: 20px;
    bottom: 20px;
    width: min(300px, 36%);
    padding: 12px 14px;
    border: 1px solid rgba(39, 54, 56, .15);
    border-radius: 8px;
    background: rgba(244, 239, 228, .9);
    box-shadow: 0 10px 24px rgba(28, 43, 44, .1);
  }

  .meter-copy { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 11px; }
  .meter-copy strong { font-weight: 650; }
  .meter-track { height: 7px; overflow: hidden; border-radius: 99px; background: rgba(61, 86, 83, .15); }
  .meter-fill { width: var(--wake-percent, 0%); height: 100%; border-radius: inherit; background: linear-gradient(90deg, #8ca79a, #e6b978); transition: width 100ms ease; }

  .hint {
    position: absolute;
    z-index: 24;
    right: 21px;
    bottom: 52px;
    margin: 0;
    color: rgba(39, 54, 56, .8);
    font-size: 11px;
    letter-spacing: .06em;
  }

  @keyframes wake-nudge {
    0% { translate: -50% -50%; }
    33% { translate: calc(-50% - 7px) calc(-50% + 1px); }
    66% { translate: calc(-50% + 7px) calc(-50% - 2px); }
    100% { translate: -50% -50%; }
  }

  @keyframes wake-ring {
    from { scale: .25; opacity: .9; }
    to { scale: 2; opacity: 0; }
  }
`;

export class OneDayWakeUp extends OneDayGameComponent {
  #clicks = 0;
  #decayTimer = 0;
  #lastActionAt = 0;

  constructor() {
    super();
    this.mount(`
      <section class="od-stage wake-stage" aria-label="连续点击唤醒机制">
        <div class="od-hud">
          <p class="od-label">WAKE-UP MECHANIC</p>
          <p class="od-status" role="status" aria-live="polite">等待连续操作</p>
        </div>
        <button class="wake-target" type="button" aria-label="连续点击或按空格键唤醒目标" aria-describedby="wake-hint">
          <slot name="target">
            <span class="neutral-target" aria-hidden="true">WAKE</span>
          </slot>
        </button>
        <span class="pulse-ring" aria-hidden="true"></span>
        <div class="wake-meter" aria-hidden="true">
          <div class="meter-copy"><strong>唤醒进度</strong><span class="meter-value">0%</span></div>
          <div class="meter-track"><div class="meter-fill"></div></div>
        </div>
        <p class="hint" id="wake-hint">连续点击目标 · 键盘可用 Enter / Space</p>
        <button class="od-reset" type="button">重置机制</button>
      </section>
    `, styles);

    this.shadowRoot.querySelector(".wake-target").addEventListener("click", () => this.#wake());
    this.shadowRoot.querySelector(".od-reset").addEventListener("click", () => this.reset());
  }

  connectedCallback() {
    this.#startDecay();
  }

  disconnectedCallback() {
    window.clearInterval(this.#decayTimer);
  }

  #startDecay() {
    window.clearInterval(this.#decayTimer);
    this.#decayTimer = window.setInterval(() => {
      if (this.hasAttribute("disabled") || this.isComplete || !this.progress) return;
      if (performance.now() - this.#lastActionAt < 720) return;
      this.setProgress(this.progress - 0.018, { component: "wake-up", clicks: this.#clicks });
      this.#render();
    }, 100);
  }

  #wake() {
    if (this.hasAttribute("disabled") || this.isComplete) return;
    this.#clicks += 1;
    this.#lastActionAt = performance.now();
    this.setProgress(this.progress + 0.115, { component: "wake-up", clicks: this.#clicks });
    this.#animateTap();
    this.#render();
  }

  #animateTap() {
    const target = this.shadowRoot.querySelector(".wake-target");
    const ring = this.shadowRoot.querySelector(".pulse-ring");
    target.classList.remove("is-tapped");
    ring.classList.remove("is-active");
    requestAnimationFrame(() => {
      target.classList.add("is-tapped");
      ring.classList.add("is-active");
    });
  }

  #render() {
    const percentage = Math.round(this.progress * 100);
    const stage = this.shadowRoot.querySelector(".wake-stage");
    const target = this.shadowRoot.querySelector(".wake-target");
    const status = this.shadowRoot.querySelector(".od-status");
    stage.style.setProperty("--wake-progress", this.progress);
    stage.style.setProperty("--wake-percent", `${percentage}%`);
    stage.style.setProperty("--wake-scale", .84 + this.progress * .16);
    stage.style.setProperty("--wake-ring-opacity", .28 + this.progress * .5);
    stage.style.setProperty("--wake-offset", `${(1 - this.progress) * 10}px`);
    target.dataset.awake = String(this.isComplete);
    target.setAttribute("aria-label", this.isComplete ? "目标唤醒完成" : `连续点击唤醒目标，当前进度 ${percentage}%`);
    this.shadowRoot.querySelector(".meter-value").textContent = `${percentage}%`;
    status.textContent = this.isComplete ? "唤醒完成" : this.progress > .67 ? "接近完成" : this.progress > .3 ? "保持节奏" : "等待连续操作";
    status.dataset.complete = String(this.isComplete);
  }

  reset() {
    this.#clicks = 0;
    this.#lastActionAt = 0;
    this.resetState({ component: "wake-up" });
    this.#render();
    this.shadowRoot.querySelector(".wake-target").focus({ preventScroll: true });
  }
}

if (!customElements.get("one-day-wake-up")) {
  customElements.define("one-day-wake-up", OneDayWakeUp);
}
