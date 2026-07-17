export const componentBaseStyles = `
  :host {
    --od-paper: #f4efe4;
    --od-ink: #273638;
    --od-muted: #657879;
    --od-moss: #6f877b;
    --od-moss-dark: #3d5653;
    --od-sky: #9cadac;
    --od-clay: #d77d57;
    --od-gold: #e6b978;
    --od-shadow: rgba(28, 43, 44, 0.22);
    display: block;
    width: 100%;
    min-width: 720px;
    color: var(--od-ink);
    font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    contain: content;
  }

  *, *::before, *::after { box-sizing: border-box; }
  button { font: inherit; }

  .od-stage {
    position: relative;
    min-height: var(--od-stage-height, 520px);
    overflow: hidden;
    isolation: isolate;
    border: 1px solid rgba(39, 54, 56, 0.18);
    background: #d8d3c8;
  }

  .od-hud {
    position: absolute;
    z-index: 30;
    left: 20px;
    right: 20px;
    top: 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    pointer-events: none;
  }

  .od-label, .od-status {
    margin: 0;
    padding: 8px 11px;
    color: var(--od-ink);
    border: 1px solid rgba(39, 54, 56, 0.15);
    border-radius: 999px;
    background: rgba(244, 239, 228, 0.82);
    box-shadow: 0 8px 24px rgba(28, 43, 44, 0.08);
    backdrop-filter: blur(10px);
    font-size: 10px;
    line-height: 1;
    letter-spacing: 0.08em;
  }

  .od-status[data-complete="true"] { color: var(--od-paper); background: var(--od-moss-dark); }

  .od-reset {
    position: absolute;
    z-index: 32;
    right: 20px;
    bottom: 18px;
    padding: 8px 0 5px;
    color: rgba(39, 54, 56, 0.72);
    border: 0;
    border-bottom: 1px solid currentColor;
    background: transparent;
    cursor: pointer;
    font-size: 10px;
    letter-spacing: 0.1em;
  }

  .od-reset:hover, .od-reset:focus-visible { color: var(--od-ink); }
  :host([disabled]) { filter: grayscale(0.65); opacity: 0.72; pointer-events: none; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 1ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 1ms !important;
      scroll-behavior: auto !important;
    }
  }
`;

export function clamp(value, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

export class OneDayGameComponent extends HTMLElement {
  #state = { phase: "idle", progress: 0 };
  #completionEmitted = false;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  get phase() { return this.#state.phase; }
  get progress() { return this.#state.progress; }
  get isComplete() { return this.#state.phase === "complete"; }

  mount(markup, styles = "") {
    this.shadowRoot.innerHTML = `<style>${componentBaseStyles}${styles}</style>${markup}`;
    return this.shadowRoot;
  }

  setProgress(progress, detail = {}) {
    const next = clamp(Number(progress) || 0);
    const nextPhase = next >= 1 ? "complete" : next > 0 ? "active" : "idle";
    const changed = next !== this.#state.progress || nextPhase !== this.#state.phase;
    this.#state = { phase: nextPhase, progress: next };
    if (!changed) return;

    this.dispatchEvent(new CustomEvent("one-day:progress", {
      bubbles: true,
      composed: true,
      detail: { ...detail, progress: next, phase: nextPhase },
    }));

    if (nextPhase === "complete" && this.#state.phase === "complete" && !this.#completionEmitted) {
      this.#completionEmitted = true;
      this.dispatchEvent(new CustomEvent("one-day:complete", {
        bubbles: true,
        composed: true,
        detail: { ...detail, progress: 1, phase: "complete" },
      }));
    }
  }

  resetState(detail = {}) {
    this.#state = { phase: "idle", progress: 0 };
    this.#completionEmitted = false;
    this.dispatchEvent(new CustomEvent("one-day:reset", {
      bubbles: true,
      composed: true,
      detail,
    }));
  }
}
