const canvas = document.querySelector("#rainCanvas");
const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
const scene = document.querySelector("#scene");
const lightningLayer = document.querySelector("#lightning");
const fpsOutput = document.querySelector("#fpsOutput");
const intensityRange = document.querySelector("#intensityRange");
const windRange = document.querySelector("#windRange");
const intensityOutput = document.querySelector("#intensityOutput");
const windOutput = document.querySelector("#windOutput");
const precipitationValue = document.querySelector("#precipitationValue");
const windValue = document.querySelector("#windValue");
const soundButton = document.querySelector("#soundButton");
const lightningButton = document.querySelector("#lightningButton");
const pauseButton = document.querySelector("#pauseButton");
const collapseButton = document.querySelector("#collapseButton");
const controls = document.querySelector(".controls");
const presetButtons = [...document.querySelectorAll("[data-preset]")];
const techButton = document.querySelector("#techButton");
const techDialog = document.querySelector("#techDialog");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const state = {
  intensity: 58,
  wind: -12,
  paused: false,
  lightning: true,
  quality: 1,
};

const presets = {
  drizzle: { intensity: 24, wind: -4 },
  steady: { intensity: 58, wind: -12 },
  storm: { intensity: 92, wind: 28 },
};

class RainAudio {
  constructor() {
    this.context = null;
    this.gain = null;
    this.source = null;
    this.enabled = false;
  }

  async setEnabled(enabled) {
    if (enabled && !this.context) this.create();
    if (!this.context) return;
    await this.context.resume();
    const now = this.context.currentTime;
    this.gain.gain.cancelScheduledValues(now);
    this.gain.gain.setValueAtTime(this.gain.gain.value, now);
    this.gain.gain.linearRampToValueAtTime(enabled ? this.volumeForRain() : 0, now + .35);
    this.enabled = enabled;
  }

  create() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    const seconds = 2;
    const buffer = this.context.createBuffer(2, this.context.sampleRate * seconds, this.context.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      let last = 0;
      for (let i = 0; i < data.length; i += 1) {
        const white = Math.random() * 2 - 1;
        last = last * .985 + white * .15;
        data[i] = last * .52 + white * .06;
      }
    }
    this.source = this.context.createBufferSource();
    this.source.buffer = buffer;
    this.source.loop = true;
    const highpass = this.context.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 480;
    const lowpass = this.context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 5200;
    this.gain = this.context.createGain();
    this.gain.gain.value = 0;
    this.source.connect(highpass).connect(lowpass).connect(this.gain).connect(this.context.destination);
    this.source.start();
  }

  volumeForRain() {
    return .035 + state.intensity * .00115;
  }

  updateVolume() {
    if (!this.enabled || !this.context) return;
    this.gain.gain.setTargetAtTime(this.volumeForRain(), this.context.currentTime, .12);
  }
}

class RainEngine {
  constructor() {
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.drops = [];
    this.ripples = [];
    this.lastTime = performance.now();
    this.frameSamples = [];
    this.lastFpsUpdate = this.lastTime;
    this.lastLightning = this.lastTime;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(scene);
    this.resize();
    this.syncParticlePool();
    requestAnimationFrame((time) => this.frame(time));
  }

  resize() {
    const rect = scene.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(this.width * this.dpr);
    canvas.height = Math.round(this.height * this.dpr);
    canvas.style.width = `${this.width}px`;
    canvas.style.height = `${this.height}px`;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.syncParticlePool();
  }

  targetCount() {
    const areaScale = Math.min(1.4, Math.max(.65, (this.width * this.height) / 1100000));
    const motionScale = reducedMotion.matches ? .35 : 1;
    return Math.round((70 + state.intensity * 4.8) * areaScale * state.quality * motionScale);
  }

  syncParticlePool() {
    const target = this.targetCount();
    while (this.drops.length < target) this.drops.push(this.makeDrop(true));
    if (this.drops.length > target) this.drops.length = target;
  }

  makeDrop(scattered = false) {
    const depth = Math.random();
    return {
      x: Math.random() * (this.width + 240) - 120,
      y: scattered ? Math.random() * this.height : -80 - Math.random() * 240,
      depth,
      length: 7 + depth * 23 + Math.random() * 11,
      speed: 420 + depth * 860 + Math.random() * 180,
      opacity: .13 + depth * .41,
      thickness: .45 + depth * 1.05,
      impactY: this.height * (.72 + Math.random() * .3),
      impacted: false,
    };
  }

  recycle(drop) {
    const fresh = this.makeDrop(false);
    Object.assign(drop, fresh);
  }

  addRipple(x, y, force = 1) {
    if (this.ripples.length > 38) this.ripples.shift();
    this.ripples.push({ x, y, age: 0, life: .55 + Math.random() * .35, size: (8 + Math.random() * 11) * force });
  }

  drawDrop(drop) {
    const slant = state.wind * .12 * (drop.length / 18);
    const gradient = ctx.createLinearGradient(drop.x, drop.y - drop.length, drop.x + slant, drop.y);
    gradient.addColorStop(0, "rgba(214, 232, 240, 0)");
    gradient.addColorStop(1, `rgba(222, 238, 244, ${drop.opacity})`);
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y - drop.length);
    ctx.lineTo(drop.x + slant, drop.y);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = drop.thickness;
    ctx.stroke();
  }

  drawRipple(ripple) {
    const progress = ripple.age / ripple.life;
    const radius = ripple.size * (1 + progress * 2.2);
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, radius, radius * .24, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(211, 231, 239, ${.34 * (1 - progress)})`;
    ctx.lineWidth = .7;
    ctx.stroke();
    if (progress < .34) {
      ctx.beginPath();
      ctx.moveTo(ripple.x - 3, ripple.y);
      ctx.quadraticCurveTo(ripple.x, ripple.y - ripple.size * .65, ripple.x + 3, ripple.y);
      ctx.strokeStyle = `rgba(225, 240, 246, ${.28 * (1 - progress * 2.8)})`;
      ctx.stroke();
    }
  }

  maybeFlash(time) {
    if (!state.lightning || state.paused || reducedMotion.matches) return;
    const interval = Math.max(4200, 12800 - state.intensity * 72);
    if (time - this.lastLightning > interval && Math.random() < .012) {
      this.lastLightning = time;
      lightningLayer.classList.remove("is-flashing");
      void lightningLayer.offsetWidth;
      lightningLayer.classList.add("is-flashing");
    }
  }

  monitorPerformance(delta, time) {
    this.frameSamples.push(1000 / Math.max(delta, 1));
    if (this.frameSamples.length > 50) this.frameSamples.shift();
    if (time - this.lastFpsUpdate < 1000) return;
    const fps = Math.round(this.frameSamples.reduce((sum, value) => sum + value, 0) / this.frameSamples.length);
    fpsOutput.value = `${Math.min(60, fps)} FPS`;
    if (fps < 46 && state.quality > .58) {
      state.quality = Math.max(.58, state.quality - .1);
      this.syncParticlePool();
    } else if (fps > 57 && state.quality < 1) {
      state.quality = Math.min(1, state.quality + .04);
      this.syncParticlePool();
    }
    this.lastFpsUpdate = time;
  }

  frame(time) {
    const delta = Math.min(33, time - this.lastTime);
    this.lastTime = time;
    ctx.clearRect(0, 0, this.width, this.height);
    const seconds = delta / 1000;

    for (const drop of this.drops) {
      if (!state.paused) {
        drop.y += drop.speed * seconds * (.64 + state.intensity / 150);
        drop.x += state.wind * seconds * (1.5 + drop.depth * 1.8);
      }
      this.drawDrop(drop);
      if (!state.paused && !drop.impacted && drop.y >= drop.impactY && Math.random() < .28) {
        drop.impacted = true;
        if (drop.x > this.width * .25 && drop.x < this.width * .92) this.addRipple(drop.x, drop.impactY, .7 + drop.depth * .55);
      }
      if (drop.y > this.height + 60 || drop.x < -180 || drop.x > this.width + 180) this.recycle(drop);
    }

    for (let i = this.ripples.length - 1; i >= 0; i -= 1) {
      const ripple = this.ripples[i];
      if (!state.paused) ripple.age += seconds;
      this.drawRipple(ripple);
      if (ripple.age >= ripple.life) this.ripples.splice(i, 1);
    }

    this.maybeFlash(time);
    this.monitorPerformance(delta, time);
    requestAnimationFrame((nextTime) => this.frame(nextTime));
  }
}

const audio = new RainAudio();
const engine = new RainEngine();

function setPressed(button, pressed) {
  button.setAttribute("aria-checked", String(pressed));
}

function updateControls() {
  intensityRange.value = String(state.intensity);
  windRange.value = String(state.wind);
  intensityOutput.value = `${state.intensity}%`;
  const direction = state.wind === 0 ? "无风" : state.wind < 0 ? `偏西 ${Math.abs(state.wind)}` : `偏东 ${state.wind}`;
  windOutput.value = direction;
  precipitationValue.innerHTML = `${(state.intensity * .145).toFixed(1)} <small>mm/h</small>`;
  const windSpeed = (state.wind / 10).toFixed(1).replace("-", "−");
  windValue.innerHTML = `${windSpeed} <small>m/s</small>`;
  scene.style.setProperty("--intensity", state.intensity);
  engine.syncParticlePool();
  audio.updateVolume();
}

function selectPreset(name) {
  Object.assign(state, presets[name]);
  presetButtons.forEach((button) => {
    const active = button.dataset.preset === name;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  updateControls();
}

presetButtons.forEach((button) => button.addEventListener("click", () => selectPreset(button.dataset.preset)));

intensityRange.addEventListener("input", () => {
  state.intensity = Number(intensityRange.value);
  presetButtons.forEach((button) => { button.classList.remove("is-active"); button.setAttribute("aria-pressed", "false"); });
  updateControls();
});

windRange.addEventListener("input", () => {
  state.wind = Number(windRange.value);
  presetButtons.forEach((button) => { button.classList.remove("is-active"); button.setAttribute("aria-pressed", "false"); });
  updateControls();
});

soundButton.addEventListener("click", async () => {
  const enabled = soundButton.getAttribute("aria-checked") !== "true";
  setPressed(soundButton, enabled);
  await audio.setEnabled(enabled);
});

lightningButton.addEventListener("click", () => {
  state.lightning = !state.lightning;
  setPressed(lightningButton, state.lightning);
});

pauseButton.addEventListener("click", () => {
  state.paused = !state.paused;
  pauseButton.setAttribute("aria-pressed", String(state.paused));
  pauseButton.innerHTML = state.paused ? '<span aria-hidden="true">▶</span> 继续下雨' : '<span aria-hidden="true">Ⅱ</span> 暂停雨幕';
});

collapseButton.addEventListener("click", () => {
  const collapsed = controls.classList.toggle("is-collapsed");
  collapseButton.textContent = collapsed ? "+" : "−";
  collapseButton.setAttribute("aria-expanded", String(!collapsed));
  collapseButton.setAttribute("aria-label", collapsed ? "展开控制面板" : "收起控制面板");
});

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = Math.max(event.clientY - rect.top, engine.height * .68);
  engine.addRipple(x, y, 1.4);
  engine.addRipple(x + 7, y + 3, .75);
});

techButton.addEventListener("click", () => techDialog.showModal());
techDialog.addEventListener("click", (event) => {
  if (event.target === techDialog) techDialog.close();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && audio.enabled) audio.context?.suspend();
  if (!document.hidden && audio.enabled) audio.context?.resume();
});

updateControls();
