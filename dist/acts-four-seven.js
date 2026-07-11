(function (global) {
  "use strict";

  const reduceMotion = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  class DeepActs {
    constructor(container, options = {}) {
      this.container = container;
      this.options = options;
      this.act = 0;
      this.destroyed = false;
      this.cleanups = [];
      this.frame = 0;
      this.timer = 0;
      this.state = {};
      this.root = document.createElement("section");
      this.root.className = "deep-acts";
      this.root.hidden = true;
      this.root.setAttribute("aria-label", "夜晚的潜水艇");
      this.root.setAttribute("aria-live", "polite");
      this.container.appendChild(this.root);
    }

    emit(name, detail = {}) {
      const payload = Object.assign({ act: this.act }, detail);
      this.container.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: payload }));
    }

    listen(target, type, handler, options) {
      target.addEventListener(type, handler, options);
      this.cleanups.push(() => target.removeEventListener(type, handler, options));
    }

    clearScene() {
      cancelAnimationFrame(this.frame);
      clearTimeout(this.timer);
      this.cleanups.splice(0).forEach((fn) => fn());
      this.root.replaceChildren();
      this.state = {};
    }

    show(act = 4) {
      if (this.destroyed) return;
      this.root.hidden = false;
      this.start(act);
    }

    hide() {
      this.clearScene();
      this.root.hidden = true;
      this.act = 0;
    }

    start(act) {
      const number = clamp(Number(act) || 4, 4, 7);
      this.clearScene();
      this.act = number;
      this.root.dataset.act = String(number);
      this.root.className = `deep-acts deep-acts--${number}`;
      if (number === 4) this.renderActFour();
      if (number === 5) this.renderActFive();
      if (number === 6) this.renderActSix();
      if (number === 7) this.renderActSeven();
      this.emit("one-day:act-change");
    }

    chrome(kicker, title, story, hint) {
      return `
        <header class="deep-acts__header"><p>回到深海</p><span>${kicker}</span><h2>${title}</h2></header>
        <div class="deep-acts__copy"><p>${story}</p><small><i>＋</i>${hint}</small></div>
        <p class="deep-acts__folio" aria-hidden="true">ACT 0${this.act} / NIGHT SUBMARINE</p>
        <div class="deep-acts__grain" aria-hidden="true"></div>`;
    }

    completeAct(delay = 900) {
      if (this.state.complete) return;
      this.state.complete = true;
      this.root.classList.add("is-complete");
      this.emit("one-day:act-complete");
      this.timer = setTimeout(() => this.start(this.act + 1), reduceMotion ? 250 : delay);
    }

    renderActFour() {
      this.root.innerHTML = `
        <div class="deep-sea" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="research-sub" aria-label="被钢索困住的科考潜艇"><span class="research-sub__lamp"></span><span class="research-sub__window"></span><span class="research-sub__cable"></span><span class="support-zone"></span></div>
        <button class="player-sub" type="button" aria-label="小型潜水艇。拖动或用方向键移动到发光支撑点"><span></span></button>
        <button class="thruster" type="button" aria-label="长按推进器，帮助科考艇脱困" aria-keyshortcuts="Space Enter ArrowRight ArrowUp"><b>推进器</b><small>HOLD</small><i></i></button>
        <div class="deep-meter" role="progressbar" aria-label="救援推进进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
        ${this.chrome("第四幕", "夜晚的潜水艇。", "它大得像一整片黑夜。", "先把小潜艇拖到船尾的发光支撑点")}`;

      const sub = this.root.querySelector(".player-sub");
      const target = this.root.querySelector(".support-zone");
      const thruster = this.root.querySelector(".thruster");
      const meter = this.root.querySelector(".deep-meter");
      const hint = this.root.querySelector(".deep-acts__copy small");
      this.state = { x: 16, y: 66, aligned: false, pushing: false, progress: 0, last: performance.now() };

      const place = () => {
        sub.style.left = `${this.state.x}%`;
        sub.style.top = `${this.state.y}%`;
        const a = sub.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        const overlap = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        this.state.aligned = overlap > Math.min(a.width * a.height, b.width * b.height) * 0.32;
        this.root.classList.toggle("is-aligned", this.state.aligned);
        thruster.disabled = !this.state.aligned;
        hint.innerHTML = this.state.aligned ? "<i>＋</i>对准了。长按推进器，不要松开" : "<i>＋</i>先把小潜艇拖到船尾的发光支撑点";
      };
      let drag = null;
      this.listen(sub, "pointerdown", (event) => {
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, sx: this.state.x, sy: this.state.y };
        sub.setPointerCapture(event.pointerId);
      });
      this.listen(sub, "pointermove", (event) => {
        if (!drag || drag.id !== event.pointerId) return;
        const r = this.root.getBoundingClientRect();
        this.state.x = clamp(drag.sx + (event.clientX - drag.x) / r.width * 100, 4, 70);
        this.state.y = clamp(drag.sy + (event.clientY - drag.y) / r.height * 100, 24, 78);
        place();
      });
      const drop = (event) => { if (drag && drag.id === event.pointerId) drag = null; };
      this.listen(sub, "pointerup", drop);
      this.listen(sub, "pointercancel", drop);
      this.listen(sub, "keydown", (event) => {
        const moves = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] };
        if (!moves[event.key]) return;
        event.preventDefault();
        this.state.x = clamp(this.state.x + moves[event.key][0], 4, 70);
        this.state.y = clamp(this.state.y + moves[event.key][1], 24, 78);
        place();
      });
      const pushOn = (event) => {
        if (thruster.disabled || this.state.complete) return;
        event.preventDefault();
        this.state.pushing = true;
        thruster.classList.add("is-held");
      };
      const pushOff = () => { this.state.pushing = false; thruster.classList.remove("is-held"); };
      this.listen(thruster, "pointerdown", pushOn);
      this.listen(global, "pointerup", pushOff);
      this.listen(thruster, "keydown", (event) => {
        if ((event.key === "ArrowRight" || event.key === "ArrowUp") && !thruster.disabled) {
          event.preventDefault();
          this.state.progress = clamp(this.state.progress + 25, 0, 100);
          meter.style.setProperty("--progress", `${this.state.progress}%`);
          meter.setAttribute("aria-valuenow", String(Math.round(this.state.progress)));
          if (this.state.progress >= 100) {
            pushOff();
            hint.innerHTML = "<i>＋</i>金属重新浮了起来";
            this.completeAct(1500);
          }
          return;
        }
        if ((event.key === " " || event.key === "Enter") && !event.repeat) pushOn(event);
      });
      this.listen(thruster, "keyup", (event) => { if (event.key === " " || event.key === "Enter") pushOff(); });
      const tick = (now) => {
        if (this.state.complete) return;
        const dt = Math.min(40, now - this.state.last);
        this.state.last = now;
        if (this.state.pushing && this.state.aligned) this.state.progress += dt / (reduceMotion ? 12 : 24);
        else this.state.progress -= dt / 65;
        this.state.progress = clamp(this.state.progress, 0, 100);
        meter.style.setProperty("--progress", `${this.state.progress}%`);
        meter.setAttribute("aria-valuenow", String(Math.round(this.state.progress)));
        if (this.state.progress >= 100) {
          pushOff();
          hint.innerHTML = "<i>＋</i>金属重新浮了起来";
          this.completeAct(1500);
          return;
        }
        this.frame = requestAnimationFrame(tick);
      };
      place();
      this.frame = requestAnimationFrame(tick);
      sub.focus({ preventScroll: true });
    }

    renderActFive() {
      this.root.innerHTML = `
        <div class="deep-sea" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="window-pair window-pair--left"><span></span></div><div class="window-pair window-pair--right"><span class="crew-shadow"></span></div>
        <button class="searchlight" type="button" aria-label="拖动探照灯或用方向键，将光束对准右侧舷窗"><span></span></button>
        <div class="light-beam" aria-hidden="true"></div>
        <div class="gaze-meter" role="progressbar" aria-label="目光稳定时间" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
        ${this.chrome("第五幕", "一秒静默。", "她看见了舷窗后的人。", "拖动探照灯，对准另一艘船的舷窗")}`;
      const lamp = this.root.querySelector(".searchlight");
      const target = this.root.querySelector(".window-pair--right");
      const meter = this.root.querySelector(".gaze-meter");
      const hint = this.root.querySelector(".deep-acts__copy small");
      this.state = { x: 42, y: 72, stable: 0, last: performance.now() };
      const place = () => {
        lamp.style.left = `${this.state.x}%`;
        lamp.style.top = `${this.state.y}%`;
        const a = lamp.getBoundingClientRect(), b = target.getBoundingClientRect();
        this.state.aimed = Math.hypot(a.left + a.width / 2 - (b.left + b.width / 2), a.top + a.height / 2 - (b.top + b.height / 2)) < b.width * .75;
        this.root.classList.toggle("is-aimed", this.state.aimed);
      };
      let pointer = null;
      this.listen(lamp, "pointerdown", (event) => { pointer = event.pointerId; lamp.setPointerCapture(event.pointerId); });
      this.listen(lamp, "pointermove", (event) => {
        if (pointer !== event.pointerId) return;
        const r = this.root.getBoundingClientRect();
        this.state.x = clamp((event.clientX - r.left) / r.width * 100, 18, 86);
        this.state.y = clamp((event.clientY - r.top) / r.height * 100, 25, 78);
        place();
      });
      const end = (event) => { if (pointer === event.pointerId) pointer = null; };
      this.listen(lamp, "pointerup", end); this.listen(lamp, "pointercancel", end);
      this.listen(lamp, "keydown", (event) => {
        const moves = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] };
        if (moves[event.key]) {
          event.preventDefault(); this.state.x += moves[event.key][0]; this.state.y += moves[event.key][1]; place();
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault(); this.state.x = 77; this.state.y = 48; place();
        }
      });
      const tick = (now) => {
        const dt = Math.min(50, now - this.state.last); this.state.last = now;
        this.state.stable = clamp(this.state.stable + (this.state.aimed ? dt : -dt * 1.5), 0, reduceMotion ? 500 : 1000);
        const max = reduceMotion ? 500 : 1000, progress = this.state.stable / max * 100;
        meter.style.setProperty("--progress", `${progress}%`); meter.setAttribute("aria-valuenow", String(Math.round(progress)));
        if (progress >= 100) {
          hint.innerHTML = "<i>＋</i>在那一秒里，没有海水，没有距离，也没有声音";
          this.completeAct(1700); return;
        }
        this.frame = requestAnimationFrame(tick);
      };
      place(); this.frame = requestAnimationFrame(tick); lamp.focus({ preventScroll: true });
    }

    renderActSix() {
      this.root.innerHTML = `
        <div class="surface-rings" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="rising-sub" aria-hidden="true"><span></span></div>
        <div class="clock-return" aria-hidden="true">06:12</div>
        <button class="continue-rise" type="button">睁开眼睛 <span>→</span></button>
        ${this.chrome("第六幕", "上浮。", "房间和昨晚没有什么不同。", "她不确定那是不是一场梦")}`;
      this.state = { complete: false };
      const button = this.root.querySelector(".continue-rise");
      const finish = () => {
        if (this.state.complete) return;
        this.state.complete = true;
        this.root.classList.add("is-complete");
        this.emit("one-day:act-complete");
        this.timer = setTimeout(() => this.start(7), reduceMotion ? 200 : 800);
      };
      this.listen(button, "click", finish);
      this.timer = setTimeout(() => button.classList.add("is-ready"), reduceMotion ? 100 : 2400);
      button.focus({ preventScroll: true });
    }

    renderActSeven() {
      this.root.innerHTML = `
        <canvas class="plankton" aria-hidden="true"></canvas>
        <div class="resting-sub" aria-hidden="true"><span></span></div>
        <div class="final-copy"><p>那艘潜水艇从未离开。</p><small>它只是从深海，驶入了记忆的暗流。</small><strong>回到深海</strong><b>END</b></div>
        <button class="plankton-control" type="button" aria-label="移动指针或按方向键，轻轻惊动发光浮游生物"></button>
        <button class="final-return" type="button" aria-label="返回故事开头"><span aria-hidden="true">↺</span> 返回开头</button>
        ${this.chrome("第七幕", "永恒的夜。", "这里不再有任务。", "移动光标，听海水慢慢安静下来")}`;
      const canvas = this.root.querySelector("canvas"), ctx = canvas.getContext("2d");
      const control = this.root.querySelector(".plankton-control");
      const returnButton = this.root.querySelector(".final-return");
      const particles = Array.from({ length: reduceMotion ? 28 : 72 }, (_, i) => ({ x: (i * 73 % 101) / 100, y: (i * 47 % 97) / 100, vx: 0, vy: 0, r: 0.7 + i % 4 * .35 }));
      const pointer = { x: -.5, y: -.5 };
      const resize = () => { const r = this.root.getBoundingClientRect(), d = Math.min(2, global.devicePixelRatio || 1); canvas.width = r.width * d; canvas.height = r.height * d; canvas.style.width = `${r.width}px`; canvas.style.height = `${r.height}px`; ctx.setTransform(d, 0, 0, d, 0, 0); };
      const move = (x, y) => { const r = this.root.getBoundingClientRect(); pointer.x = (x - r.left) / r.width; pointer.y = (y - r.top) / r.height; };
      this.listen(this.root, "pointermove", (e) => move(e.clientX, e.clientY));
      this.listen(control, "keydown", (e) => { const m = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.04], ArrowDown: [0, .04] }[e.key]; if (m) { e.preventDefault(); pointer.x = clamp(pointer.x + m[0], 0, 1); pointer.y = clamp(pointer.y + m[1], 0, 1); } });
      this.listen(global, "resize", resize); resize();
      const draw = () => {
        const w = canvas.clientWidth, h = canvas.clientHeight; ctx.clearRect(0, 0, w, h);
        particles.forEach((p) => {
          const dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.max(.025, Math.hypot(dx, dy));
          if (d < .16 && !reduceMotion) { p.vx += dx / d * .0008; p.vy += dy / d * .0008; }
          p.vx *= .965; p.vy *= .965; p.x = (p.x + p.vx + 1) % 1; p.y = (p.y + p.vy + 1) % 1;
          const glow = d < .2 ? 1 : .42; ctx.beginPath(); ctx.fillStyle = `rgba(166,224,236,${glow})`; ctx.shadowBlur = 9; ctx.shadowColor = "#83d5e7"; ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2); ctx.fill();
        });
        if (!reduceMotion) this.frame = requestAnimationFrame(draw);
      };
      this.listen(returnButton, "click", () => {
        global.location.replace(`${global.location.pathname}${global.location.search}`);
      });
      draw(); control.focus({ preventScroll: true });
      this.emit("one-day:act-complete", { final: true });
      this.emit("one-day:deep-complete", { final: true });
    }

    destroy() {
      this.clearScene(); this.root.remove(); this.destroyed = true;
    }
  }

  global.OneDayDeepActs = {
    init(options = {}) {
      const container = typeof options.container === "string" ? document.querySelector(options.container) : options.container;
      if (!container || !container.appendChild) return null;
      return new DeepActs(container, options);
    }
  };
})(window);
