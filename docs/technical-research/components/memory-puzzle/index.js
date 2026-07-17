import { OneDayGameComponent } from "../core/game-component.js";

const PIECE_COUNT = 3;
const SNAP_RADIUS = 82;

const styles = `
  :host { --od-stage-height: 520px; }

  .puzzle-stage {
    background: var(--od-component-surface, transparent);
  }

  .puzzle-stage::before {
    content: "";
    position: absolute;
    inset: 76px 18px 16px;
    z-index: 0;
    border: 1px solid rgba(39, 54, 56, 0.08);
    background: transparent;
  }

  .puzzle-stage::after {
    content: "";
    position: absolute;
    z-index: 1;
    inset: auto 0 0;
    height: 43%;
    pointer-events: none;
    background: linear-gradient(0deg, rgba(56, 68, 64, 0.06), transparent);
  }

  .memory-board { position: absolute; inset: 0; z-index: 4; }

  .solution {
    position: absolute;
    top: 102px;
    left: 50%;
    width: 504px;
    height: 176px;
    transform: translateX(-50%);
    display: grid;
    grid-template-columns: repeat(3, 168px);
    border: 1px solid rgba(244, 239, 228, 0.82);
    box-shadow: 0 18px 46px rgba(29, 49, 39, 0.22), inset 0 0 0 1px rgba(39, 54, 56, 0.16);
    background-color: rgba(244, 239, 228, 0.74);
    background-image:
      linear-gradient(rgba(244, 239, 228, 0.7), rgba(244, 239, 228, 0.7)),
      var(--puzzle-image, linear-gradient(155deg, #b9cbc2, #789588 48%, #d6bb79));
    background-size: cover, 504px auto;
    background-position: center, center;
  }

  .target {
    position: relative;
    border: 1px dashed rgba(39, 54, 56, 0.52);
  }

  .target::after {
    content: attr(data-number);
    position: absolute;
    left: 8px;
    bottom: 7px;
    color: rgba(39, 54, 56, 0.54);
    font: 600 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .piece {
    position: absolute;
    z-index: 7;
    width: 168px;
    height: 176px;
    padding: 0;
    border: 1px solid rgba(244, 239, 228, 0.82);
    border-radius: 3px;
    touch-action: none;
    cursor: grab;
    background-color: var(--od-puzzle-color, #a8b9a4);
    background-image: var(--puzzle-image, linear-gradient(155deg, #c5d5c8, #789588 48%, #d8bd76));
    background-repeat: no-repeat;
    background-size: 504px auto;
    box-shadow: 0 16px 30px rgba(24, 43, 35, 0.28);
    transition: box-shadow 160ms ease, filter 160ms ease, left 260ms cubic-bezier(.2,.8,.2,1), top 260ms cubic-bezier(.2,.8,.2,1);
  }

  .piece[data-piece="0"] { background-position: 0 50%; clip-path: polygon(0 0, 93% 0, 93% 34%, 100% 40%, 93% 47%, 93% 100%, 0 100%); }
  .piece[data-piece="1"] { background-position: -168px 50%; clip-path: polygon(7% 0, 93% 0, 93% 55%, 100% 61%, 93% 68%, 93% 100%, 7% 100%, 7% 47%, 0 40%, 7% 34%); }
  .piece[data-piece="2"] { background-position: -336px 50%; clip-path: polygon(7% 0, 100% 0, 100% 100%, 7% 100%, 7% 68%, 0 61%, 7% 55%); }

  .piece:hover:not(.is-placed), .piece:focus-visible:not(.is-placed) {
    filter: saturate(1.08) brightness(1.05);
    outline: 3px solid rgba(230, 185, 120, 0.92);
    outline-offset: 4px;
  }

  .piece.is-dragging {
    z-index: 12;
    cursor: grabbing;
    transition: box-shadow 160ms ease, filter 160ms ease;
    box-shadow: 0 26px 46px rgba(24, 43, 35, 0.36);
  }

  .piece.is-placed {
    cursor: default;
    border-color: rgba(244, 239, 228, 0.35);
    box-shadow: none;
  }

  .counter {
    position: absolute;
    z-index: 15;
    left: 50%;
    top: 292px;
    transform: translateX(-50%);
    margin: 0;
    padding: 6px 10px;
    color: rgba(244, 239, 228, 0.9);
    border-radius: 999px;
    background: rgba(39, 54, 56, 0.58);
    font-size: 10px;
    letter-spacing: 0.09em;
  }

  .instruction {
    position: absolute;
    z-index: 15;
    left: 22px;
    bottom: 18px;
    max-width: 315px;
    padding: 11px 13px;
    border-left: 2px solid var(--od-gold);
    background: rgba(244, 239, 228, 0.84);
    box-shadow: 0 10px 30px rgba(27, 43, 36, 0.14);
  }

  .instruction b, .instruction span { display: block; }
  .instruction b { margin-bottom: 4px; font: 600 11px/1.25 inherit; }
  .instruction span { color: var(--od-muted); font-size: 10px; line-height: 1.45; }

  .puzzle-stage.is-complete .solution { box-shadow: 0 0 0 3px rgba(230, 185, 120, 0.54), 0 24px 54px rgba(29, 49, 39, 0.25); }
`;

const markup = `
  <section class="od-stage puzzle-stage" aria-label="三片记忆拼图">
    <div class="od-hud">
      <p class="od-label">MEMORY / THREE FRAGMENTS</p>
      <p class="od-status" aria-live="polite">拖动碎片到对应虚线框</p>
    </div>
    <div class="memory-board">
      <div class="solution" aria-hidden="true">
        <i class="target" data-target="0" data-number="01"></i>
        <i class="target" data-target="1" data-number="02"></i>
        <i class="target" data-target="2" data-number="03"></i>
      </div>
      <button class="piece" data-piece="0" type="button" aria-label="左侧记忆碎片。按回车键自动放入正确位置"></button>
      <button class="piece" data-piece="1" type="button" aria-label="中间记忆碎片。按回车键自动放入正确位置"></button>
      <button class="piece" data-piece="2" type="button" aria-label="右侧记忆碎片。按回车键自动放入正确位置"></button>
      <p class="counter">0 / 3 已归位</p>
    </div>
    <aside class="instruction">
      <b>拖到对应位置，靠近后自动吸附</b>
      <span>键盘：Tab 选择碎片，按 Enter 或 Space 放置。</span>
    </aside>
    <button class="od-reset" type="button">打散碎片</button>
  </section>
`;

export class OneDayMemoryPuzzle extends OneDayGameComponent {
  static observedAttributes = ["image-src"];

  #placed = new Set();
  #drag = null;
  #mounted = false;
  #resizeFrame = 0;

  get disabled() {
    return this.hasAttribute("disabled");
  }

  set disabled(value) {
    this.toggleAttribute("disabled", Boolean(value));
  }

  get imageSrc() {
    return this.getAttribute("image-src") || "";
  }

  set imageSrc(value) {
    if (value) this.setAttribute("image-src", value);
    else this.removeAttribute("image-src");
  }

  connectedCallback() {
    if (!this.#mounted) {
      this.mount(markup, styles);
      this.#mounted = true;
      this.#bindEvents();
      this.#syncPuzzleImage();
    }
    window.addEventListener("resize", this.#handleResize);
    requestAnimationFrame(() => this.#layOutPieces(true));
  }

  disconnectedCallback() {
    window.removeEventListener("resize", this.#handleResize);
    cancelAnimationFrame(this.#resizeFrame);
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "image-src" && oldValue !== newValue && this.#mounted) this.#syncPuzzleImage();
  }

  reset() {
    this.#placed.clear();
    this.#drag = null;
    this.shadowRoot.querySelector(".puzzle-stage").classList.remove("is-complete");
    this.shadowRoot.querySelectorAll(".piece").forEach((piece) => {
      piece.classList.remove("is-placed", "is-dragging");
      piece.disabled = false;
      piece.setAttribute("aria-pressed", "false");
    });
    this.#layOutPieces(true);
    this.#render();
    this.resetState({ component: "memory-puzzle" });
  }

  #bindEvents() {
    this.shadowRoot.querySelectorAll(".piece").forEach((piece) => {
      piece.addEventListener("pointerdown", (event) => this.#startDrag(event, piece));
      piece.addEventListener("pointermove", (event) => this.#moveDrag(event, piece));
      piece.addEventListener("pointerup", (event) => this.#endDrag(event, piece));
      piece.addEventListener("pointercancel", () => this.#cancelDrag(piece));
      piece.addEventListener("keydown", (event) => {
        if ((event.code === "Enter" || event.code === "Space") && !piece.disabled && !this.disabled) {
          event.preventDefault();
          this.#place(piece, "keyboard");
        }
      });
    });
    this.shadowRoot.querySelector(".od-reset").addEventListener("click", () => this.reset());
  }

  #syncPuzzleImage() {
    const stage = this.shadowRoot.querySelector(".puzzle-stage");
    const source = this.imageSrc.trim();
    if (source) stage.style.setProperty("--puzzle-image", `url(${JSON.stringify(source)})`);
    else stage.style.removeProperty("--puzzle-image");
  }

  #handleResize = () => {
    cancelAnimationFrame(this.#resizeFrame);
    this.#resizeFrame = requestAnimationFrame(() => this.#layOutPieces(false));
  };

  #targetPosition(piece) {
    const board = this.shadowRoot.querySelector(".memory-board");
    const target = this.shadowRoot.querySelector(`[data-target="${piece.dataset.piece}"]`);
    const boardRect = board.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    return { x: targetRect.left - boardRect.left, y: targetRect.top - boardRect.top };
  }

  #layOutPieces(includeUnplaced) {
    const board = this.shadowRoot.querySelector(".memory-board");
    if (!board?.clientWidth) return;
    const width = board.clientWidth;
    const starts = [
      { x: 45, y: 322 },
      { x: width / 2 - 84, y: 330 },
      { x: width - 213, y: 318 },
    ];
    this.shadowRoot.querySelectorAll(".piece").forEach((piece, index) => {
      const position = this.#placed.has(index) ? this.#targetPosition(piece) : starts[index];
      if (this.#placed.has(index) || includeUnplaced) this.#setPosition(piece, position.x, position.y);
    });
    this.#render();
  }

  #setPosition(piece, x, y) {
    piece.style.left = `${Math.round(x)}px`;
    piece.style.top = `${Math.round(y)}px`;
  }

  #startDrag(event, piece) {
    if (this.disabled || piece.disabled || event.button !== 0) return;
    const board = this.shadowRoot.querySelector(".memory-board");
    const boardRect = board.getBoundingClientRect();
    const pieceRect = piece.getBoundingClientRect();
    this.#drag = {
      piece,
      pointerId: event.pointerId,
      offsetX: event.clientX - pieceRect.left,
      offsetY: event.clientY - pieceRect.top,
      boardRect,
    };
    piece.setPointerCapture(event.pointerId);
    piece.classList.add("is-dragging");
    piece.setAttribute("aria-grabbed", "true");
  }

  #moveDrag(event, piece) {
    if (!this.#drag || this.#drag.piece !== piece || event.pointerId !== this.#drag.pointerId) return;
    const board = this.shadowRoot.querySelector(".memory-board");
    const maxX = board.clientWidth - piece.offsetWidth;
    const maxY = board.clientHeight - piece.offsetHeight;
    const x = Math.min(maxX, Math.max(0, event.clientX - this.#drag.boardRect.left - this.#drag.offsetX));
    const y = Math.min(maxY, Math.max(0, event.clientY - this.#drag.boardRect.top - this.#drag.offsetY));
    this.#setPosition(piece, x, y);
  }

  #endDrag(event, piece) {
    if (!this.#drag || this.#drag.piece !== piece || event.pointerId !== this.#drag.pointerId) return;
    piece.classList.remove("is-dragging");
    piece.setAttribute("aria-grabbed", "false");
    const target = this.#targetPosition(piece);
    const currentX = Number.parseFloat(piece.style.left) || 0;
    const currentY = Number.parseFloat(piece.style.top) || 0;
    this.#drag = null;
    if (Math.hypot(currentX - target.x, currentY - target.y) <= SNAP_RADIUS) {
      this.#place(piece, "pointer");
    } else {
      this.shadowRoot.querySelector(".od-status").textContent = "还差一点，请对准同编号虚线框";
    }
  }

  #cancelDrag(piece) {
    if (!this.#drag || this.#drag.piece !== piece) return;
    this.#drag = null;
    piece.classList.remove("is-dragging");
    piece.setAttribute("aria-grabbed", "false");
  }

  #place(piece, input) {
    const index = Number(piece.dataset.piece);
    if (this.#placed.has(index)) return;
    const target = this.#targetPosition(piece);
    this.#setPosition(piece, target.x, target.y);
    this.#placed.add(index);
    piece.classList.add("is-placed");
    piece.disabled = true;
    piece.setAttribute("aria-pressed", "true");
    const complete = this.#placed.size === PIECE_COUNT;
    this.setProgress(this.#placed.size / PIECE_COUNT, {
      component: "memory-puzzle",
      placed: this.#placed.size,
      total: PIECE_COUNT,
      piece: index,
      input,
    });
    this.#render(complete);
  }

  #render() {
    const count = this.#placed.size;
    const complete = count === PIECE_COUNT;
    const stage = this.shadowRoot.querySelector(".puzzle-stage");
    const status = this.shadowRoot.querySelector(".od-status");
    this.shadowRoot.querySelector(".counter").textContent = `${count} / ${PIECE_COUNT} 已归位`;
    stage.classList.toggle("is-complete", complete);
    status.dataset.complete = String(complete);
    status.textContent = complete ? "完成：记忆重新连在一起" : count ? `已经找回 ${count} 段记忆` : "拖动碎片到对应虚线框";
  }
}

if (!customElements.get("one-day-memory-puzzle")) {
  customElements.define("one-day-memory-puzzle", OneDayMemoryPuzzle);
}
