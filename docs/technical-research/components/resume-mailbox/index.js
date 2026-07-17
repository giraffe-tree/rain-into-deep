import { OneDayGameComponent } from "../core/game-component.js";

const styles = `
  :host { --od-stage-height: 520px; }

  .mail-stage {
    background: var(--od-component-surface, transparent);
  }

  .mail-stage::before {
    content: "";
    position: absolute;
    z-index: 0;
    inset: 76px 18px 16px;
    border: 1px solid rgba(39, 54, 56, 0.08);
    background: transparent;
  }

  .mail-stage::after {
    content: "";
    position: absolute;
    z-index: 1;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(180deg, transparent 61%, rgba(40, 50, 47, 0.08));
  }

  .mailbox {
    position: absolute;
    z-index: 7;
    right: 74px;
    top: 90px;
    width: 302px;
    height: 390px;
  }

  .mailbox-fallback {
    position: absolute;
    left: 50px;
    top: 32px;
    width: 218px;
    height: 196px;
    border: 3px solid #354a48;
    border-radius: 105px 105px 12px 12px;
    background: #668178;
    box-shadow: inset 0 -18px rgba(44, 68, 64, 0.18), 0 20px 28px rgba(28, 42, 39, 0.25);
    transition: opacity 160ms ease;
  }

  .mailbox-fallback::after {
    content: "";
    position: absolute;
    left: 97px;
    top: 193px;
    width: 19px;
    height: 150px;
    border: 3px solid #354a48;
    background: #58736c;
  }

  .mailbox-skin {
    position: absolute;
    z-index: 2;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    pointer-events: none;
    object-fit: contain;
    transition: opacity 160ms ease;
  }

  .mailbox.has-skin .mailbox-skin { opacity: 1; }
  .mailbox.has-skin .mailbox-fallback { opacity: 0; }

  .slot {
    position: absolute;
    z-index: 5;
    left: 76px;
    top: 78px;
    width: 166px;
    height: 22px;
    padding: 0;
    border: 2px solid rgba(32, 46, 45, 0.94);
    border-radius: 3px;
    background: #263938;
    box-shadow: inset 0 3px 5px rgba(0, 0, 0, 0.42), 0 0 0 1px rgba(244, 239, 228, 0.22);
    pointer-events: none;
    transition: box-shadow 150ms ease, background 150ms ease;
  }

  .slot::after {
    content: "投递口";
    position: absolute;
    left: 50%;
    top: 29px;
    transform: translateX(-50%);
    color: rgba(244, 239, 228, 0.86);
    white-space: nowrap;
    font-size: 9px;
    letter-spacing: 0.14em;
    text-shadow: 0 1px 3px rgba(31, 42, 41, 0.5);
  }

  .slot.is-target {
    background: #182d2b;
    box-shadow: inset 0 3px 5px rgba(0, 0, 0, 0.42), 0 0 0 5px rgba(230, 185, 120, 0.72), 0 0 30px rgba(244, 218, 157, 0.72);
  }

  .flag {
    position: absolute;
    z-index: 6;
    left: 251px;
    top: 118px;
    width: 11px;
    height: 104px;
    border-radius: 5px;
    transform-origin: 50% 94%;
    background: #c96d4f;
    box-shadow: 0 0 0 2px #354a48;
    transition: transform 650ms cubic-bezier(.2,.9,.22,1);
  }

  .flag::before { content: ""; position: absolute; left: 7px; top: 0; width: 56px; height: 36px; background: #c96d4f; border: 2px solid #354a48; }
  .mail-stage.is-sent .flag { transform: rotate(-82deg); }

  .resume {
    position: absolute;
    z-index: 15;
    left: 104px;
    top: 193px;
    width: 148px;
    height: 190px;
    padding: 20px 18px;
    touch-action: none;
    cursor: grab;
    color: #354746;
    border: 1px solid #9c9888;
    border-radius: 2px;
    transform: rotate(-4deg);
    background: #f3ecdc;
    box-shadow: 0 20px 32px rgba(30, 44, 41, 0.28);
    transition: left 300ms cubic-bezier(.2,.8,.2,1), top 300ms cubic-bezier(.2,.8,.2,1), transform 300ms ease, opacity 300ms ease;
  }

  .resume::before {
    content: "履 歴 書";
    display: block;
    margin-bottom: 18px;
    padding-bottom: 9px;
    border-bottom: 2px solid #4b5d5b;
    font: 700 14px/1 serif;
    letter-spacing: 0.22em;
  }

  .resume::after {
    content: "";
    display: block;
    width: 100%;
    height: 66px;
    background: repeating-linear-gradient(180deg, transparent 0 10px, rgba(76, 91, 88, 0.46) 10px 11px);
  }

  .resume:hover, .resume:focus-visible {
    outline: 3px solid rgba(230, 185, 120, 0.95);
    outline-offset: 4px;
  }

  .resume.is-dragging {
    cursor: grabbing;
    transform: rotate(0);
    transition: none;
    box-shadow: 0 27px 45px rgba(30, 44, 41, 0.36);
  }

  .resume.is-sent {
    pointer-events: none;
    transform: rotate(0) scale(0.8);
    opacity: 0;
  }

  .stamp {
    position: absolute;
    z-index: 16;
    right: 386px;
    top: 215px;
    padding: 10px 14px;
    opacity: 0;
    color: #ad5744;
    border: 3px double currentColor;
    transform: rotate(-8deg) scale(1.6);
    font: 700 17px/1 serif;
    letter-spacing: 0.16em;
    transition: opacity 180ms 380ms ease, transform 280ms 380ms cubic-bezier(.2,.9,.2,1);
  }

  .mail-stage.is-sent .stamp { opacity: 0.9; transform: rotate(-8deg) scale(1); }

  .instruction {
    position: absolute;
    z-index: 18;
    left: 22px;
    bottom: 18px;
    width: 338px;
    padding: 11px 13px;
    border-left: 2px solid var(--od-gold);
    background: rgba(244, 239, 228, 0.86);
    box-shadow: 0 10px 30px rgba(27, 43, 36, 0.14);
  }

  .instruction b, .instruction span { display: block; }
  .instruction b { margin-bottom: 4px; font: 600 11px/1.25 inherit; }
  .instruction span { color: var(--od-muted); font-size: 10px; line-height: 1.45; }
`;

const markup = `
  <section class="od-stage mail-stage" aria-label="把简历投进邮箱">
    <div class="od-hud">
      <p class="od-label">APPLICATION / STREET CORNER</p>
      <p class="od-status" aria-live="polite">简历还在手中</p>
    </div>
    <button class="resume" type="button" aria-label="简历。拖动纸张上沿到邮箱投递口；按回车键直接投递" aria-keyshortcuts="Enter Space"></button>
    <div class="mailbox" aria-hidden="true">
      <div class="mailbox-fallback"></div>
      <img class="mailbox-skin" alt="" hidden />
      <div class="slot"></div>
      <div class="flag"></div>
    </div>
    <div class="stamp" aria-hidden="true">已 投 递</div>
    <aside class="instruction">
      <b>把简历上沿送进亮起的窄缝，再松开</b>
      <span>键盘：Tab 选择简历，按 Enter 或 Space 投递。</span>
    </aside>
    <button class="od-reset" type="button">取回简历</button>
  </section>
`;

export class OneDayResumeMailbox extends OneDayGameComponent {
  static observedAttributes = ["mailbox-src"];

  #sent = false;
  #drag = null;
  #mounted = false;
  #returnTimer = 0;

  get disabled() {
    return this.hasAttribute("disabled");
  }

  set disabled(value) {
    this.toggleAttribute("disabled", Boolean(value));
  }

  get mailboxSrc() {
    return this.getAttribute("mailbox-src") || "";
  }

  set mailboxSrc(value) {
    if (value) this.setAttribute("mailbox-src", value);
    else this.removeAttribute("mailbox-src");
  }

  connectedCallback() {
    if (this.#mounted) return;
    this.mount(markup, styles);
    this.#mounted = true;
    this.#bindEvents();
    this.#syncMailboxSkin();
  }

  disconnectedCallback() {
    window.clearTimeout(this.#returnTimer);
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "mailbox-src" && oldValue !== newValue && this.#mounted) this.#syncMailboxSkin();
  }

  reset() {
    window.clearTimeout(this.#returnTimer);
    this.#sent = false;
    this.#drag = null;
    const stage = this.shadowRoot.querySelector(".mail-stage");
    const resume = this.shadowRoot.querySelector(".resume");
    stage.classList.remove("is-sent");
    resume.classList.remove("is-sent", "is-dragging");
    resume.disabled = false;
    resume.style.left = "104px";
    resume.style.top = "193px";
    resume.removeAttribute("aria-grabbed");
    this.shadowRoot.querySelector(".slot").classList.remove("is-target");
    const status = this.shadowRoot.querySelector(".od-status");
    status.dataset.complete = "false";
    status.textContent = "简历还在手中";
    this.resetState({ component: "resume-mailbox" });
  }

  #bindEvents() {
    const resume = this.shadowRoot.querySelector(".resume");
    resume.addEventListener("pointerdown", (event) => this.#startDrag(event));
    resume.addEventListener("pointermove", (event) => this.#moveDrag(event));
    resume.addEventListener("pointerup", (event) => this.#endDrag(event));
    resume.addEventListener("pointercancel", () => this.#cancelDrag());
    resume.addEventListener("keydown", (event) => {
      if ((event.code === "Enter" || event.code === "Space") && !this.#sent && !this.disabled) {
        event.preventDefault();
        this.#send("keyboard");
      }
    });
    this.shadowRoot.querySelector(".od-reset").addEventListener("click", () => this.reset());
  }

  #syncMailboxSkin() {
    const mailbox = this.shadowRoot.querySelector(".mailbox");
    const image = this.shadowRoot.querySelector(".mailbox-skin");
    const source = this.mailboxSrc.trim();
    mailbox.classList.remove("has-skin");
    image.hidden = true;
    image.removeAttribute("src");
    if (!source) return;
    image.onload = () => {
      image.hidden = false;
      mailbox.classList.add("has-skin");
    };
    image.onerror = () => {
      image.hidden = true;
      mailbox.classList.remove("has-skin");
    };
    image.src = source;
  }

  #startDrag(event) {
    if (this.disabled || this.#sent || event.button !== 0) return;
    window.clearTimeout(this.#returnTimer);
    const stage = this.shadowRoot.querySelector(".mail-stage");
    const resume = this.shadowRoot.querySelector(".resume");
    const stageRect = stage.getBoundingClientRect();
    const resumeRect = resume.getBoundingClientRect();
    this.#drag = {
      pointerId: event.pointerId,
      stageRect,
      offsetX: event.clientX - resumeRect.left,
      offsetY: event.clientY - resumeRect.top,
    };
    resume.setPointerCapture(event.pointerId);
    resume.classList.add("is-dragging");
    resume.setAttribute("aria-grabbed", "true");
  }

  #moveDrag(event) {
    if (!this.#drag || this.#drag.pointerId !== event.pointerId || this.#sent) return;
    const stage = this.shadowRoot.querySelector(".mail-stage");
    const resume = this.shadowRoot.querySelector(".resume");
    const maxX = stage.clientWidth - resume.offsetWidth;
    const maxY = stage.clientHeight - resume.offsetHeight;
    const x = Math.min(maxX, Math.max(0, event.clientX - this.#drag.stageRect.left - this.#drag.offsetX));
    const y = Math.min(maxY, Math.max(0, event.clientY - this.#drag.stageRect.top - this.#drag.offsetY));
    resume.style.left = `${Math.round(x)}px`;
    resume.style.top = `${Math.round(y)}px`;
    const hit = this.#hitsSlot();
    this.shadowRoot.querySelector(".slot").classList.toggle("is-target", hit);
    this.shadowRoot.querySelector(".od-status").textContent = hit ? "对准了，松开鼠标完成投递" : "请把纸张上沿对准投递口";
  }

  #endDrag(event) {
    if (!this.#drag || this.#drag.pointerId !== event.pointerId || this.#sent) return;
    const hit = this.#hitsSlot();
    this.#drag = null;
    const resume = this.shadowRoot.querySelector(".resume");
    resume.classList.remove("is-dragging");
    resume.setAttribute("aria-grabbed", "false");
    if (hit) this.#send("pointer");
    else this.#returnResume();
  }

  #cancelDrag() {
    if (!this.#drag || this.#sent) return;
    this.#drag = null;
    const resume = this.shadowRoot.querySelector(".resume");
    resume.classList.remove("is-dragging");
    resume.setAttribute("aria-grabbed", "false");
    this.#returnResume();
  }

  #hitsSlot() {
    const resumeRect = this.shadowRoot.querySelector(".resume").getBoundingClientRect();
    const slotRect = this.shadowRoot.querySelector(".slot").getBoundingClientRect();
    const insertionX = resumeRect.left + resumeRect.width / 2;
    const insertionY = resumeRect.top + 7;
    return insertionX >= slotRect.left + 8
      && insertionX <= slotRect.right - 8
      && insertionY >= slotRect.top - 26
      && insertionY <= slotRect.bottom + 12;
  }

  #returnResume() {
    const resume = this.shadowRoot.querySelector(".resume");
    resume.style.left = "104px";
    resume.style.top = "193px";
    this.shadowRoot.querySelector(".slot").classList.remove("is-target");
    this.shadowRoot.querySelector(".od-status").textContent = "没有对准窄缝，简历回到了手中";
    window.clearTimeout(this.#returnTimer);
    this.#returnTimer = window.setTimeout(() => {
      if (!this.#sent) this.shadowRoot.querySelector(".od-status").textContent = "简历还在手中";
    }, 1300);
  }

  #send(input) {
    if (this.#sent || this.disabled) return;
    this.#sent = true;
    const stage = this.shadowRoot.querySelector(".mail-stage");
    const stageRect = stage.getBoundingClientRect();
    const slotRect = this.shadowRoot.querySelector(".slot").getBoundingClientRect();
    const resume = this.shadowRoot.querySelector(".resume");
    resume.classList.remove("is-dragging");
    resume.style.left = `${Math.round(slotRect.left - stageRect.left + slotRect.width / 2 - resume.offsetWidth / 2)}px`;
    resume.style.top = `${Math.round(slotRect.top - stageRect.top + 4)}px`;
    requestAnimationFrame(() => resume.classList.add("is-sent"));
    resume.disabled = true;
    stage.classList.add("is-sent");
    this.shadowRoot.querySelector(".slot").classList.remove("is-target");
    const status = this.shadowRoot.querySelector(".od-status");
    status.dataset.complete = "true";
    status.textContent = "已投递：接下来只需要等待回音";
    this.setProgress(1, {
      component: "resume-mailbox",
      delivered: true,
      input,
    });
  }
}

if (!customElements.get("one-day-resume-mailbox")) {
  customElements.define("one-day-resume-mailbox", OneDayResumeMailbox);
}
