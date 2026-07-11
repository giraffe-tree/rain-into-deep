(function () {
  "use strict";

  const stage = document.querySelector("#gameStage");
  if (!stage) return;

  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const button = document.createElement("button");
  button.className = "music-toggle";
  button.type = "button";
  button.innerHTML = '<span aria-hidden="true"></span><b>音乐</b><small>ON</small>';
  stage.appendChild(button);

  const scores = {
    1: { bpm: 54, root: 50, wave: "sine", cutoff: 1150, noise: .016, noiseCutoff: 1200, chords: [[0, 3, 7, 14], [-2, 3, 7, 12], [-4, 0, 7, 10], [-2, 2, 7, 12]], melody: [12, null, null, 15, null, null, 14, null, 10, null, null, 7, null, 10, null, null] },
    2: { bpm: 68, root: 53, wave: "triangle", cutoff: 1500, noise: .025, noiseCutoff: 1800, chords: [[0, 4, 7, 11], [2, 5, 9, 12], [-2, 2, 7, 9], [0, 4, 9, 14]], melody: [12, null, 16, null, 19, null, 16, null, 14, null, 12, null, 9, null, 11, null] },
    3: { bpm: 46, root: 45, wave: "sine", cutoff: 900, noise: .009, noiseCutoff: 760, chords: [[0, 3, 7, 14], [-2, 3, 7, 12], [-5, 0, 4, 10], [-3, 2, 7, 12]], melody: [12, null, null, null, 15, null, null, null, 14, null, 10, null, 7, null, null, null] },
    4: { bpm: 62, root: 36, wave: "sawtooth", cutoff: 620, noise: .018, noiseCutoff: 520, chords: [[0, 3, 7, 13], [0, 2, 7, 10], [-2, 3, 6, 12], [-1, 3, 7, 10]], melody: [12, null, 13, null, 7, null, 10, null, 12, null, 15, 14, 10, null, 7, null] },
    5: { bpm: 40, root: 40, wave: "sine", cutoff: 760, noise: .012, noiseCutoff: 430, chords: [[0, 3, 7, 14], [-5, 0, 4, 11], [-2, 2, 7, 12], [0, 5, 7, 15]], melody: [19, null, null, null, null, null, 14, null, null, null, null, 12, null, null, null, null] },
    6: { bpm: 58, root: 48, wave: "triangle", cutoff: 1350, noise: .007, noiseCutoff: 900, chords: [[0, 4, 7, 14], [2, 5, 9, 16], [4, 7, 11, 16], [0, 5, 9, 14]], melody: [12, null, 14, null, 16, null, 19, null, 16, null, 14, null, 12, null, 9, null] },
    7: { bpm: 38, root: 38, wave: "sine", cutoff: 680, noise: .014, noiseCutoff: 360, chords: [[0, 3, 7, 14], [-5, 0, 3, 10], [-2, 2, 7, 12], [-7, 0, 5, 10]], melody: [19, null, null, null, 14, null, null, null, 12, null, null, null, 10, null, null, null] },
  };

  let enabled = true;
  try { enabled = localStorage.getItem("one-day-music") !== "off"; } catch (_) {}

  let context = null;
  let master = null;
  let sceneBus = null;
  let ambience = null;
  let timer = 0;
  let suspendTimer = 0;
  let currentAct = Number(stage.dataset.act) || 1;
  let step = 0;
  let bar = 0;
  let nextNoteAt = 0;

  function midi(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  function setButtonState() {
    const live = enabled && context?.state === "running";
    button.classList.toggle("is-off", !enabled);
    button.classList.toggle("is-live", Boolean(live));
    button.setAttribute("aria-pressed", String(enabled));
    button.setAttribute("aria-label", enabled ? "关闭背景音乐" : "开启背景音乐");
    button.querySelector("small").textContent = enabled ? "ON" : "OFF";
  }

  function makeNoiseBuffer() {
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = last * .985 + white * .015;
      data[i] = white * .24 + last * 1.7;
    }
    return buffer;
  }

  function ensureContext() {
    if (!AudioContext) {
      enabled = false;
      button.hidden = true;
      return false;
    }
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      const compressor = context.createDynamicsCompressor();
      master.gain.value = 0;
      master.connect(compressor).connect(context.destination);
      timer = window.setInterval(schedule, 80);
      switchScore(currentAct, true);
    }
    return true;
  }

  function playTone(bus, frequency, when, duration, volume, type, attack = .45) {
    if (!context || !bus) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, when);
    oscillator.detune.setValueAtTime((Math.random() - .5) * 5, when);
    gain.gain.setValueAtTime(.0001, when);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), when + Math.min(attack, duration * .35));
    gain.gain.setValueAtTime(Math.max(.0002, volume * .72), when + Math.max(attack, duration * .65));
    gain.gain.exponentialRampToValueAtTime(.0001, when + duration);
    oscillator.connect(gain).connect(bus);
    oscillator.start(when);
    oscillator.stop(when + duration + .05);
  }

  function startAmbience(bus, score, when) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = makeNoiseBuffer();
    source.loop = true;
    filter.type = "lowpass";
    filter.frequency.value = score.noiseCutoff;
    filter.Q.value = .65;
    gain.gain.setValueAtTime(.0001, when);
    gain.gain.linearRampToValueAtTime(score.noise, when + 1.8);
    source.connect(filter).connect(gain).connect(bus);
    source.start(when);
    return { source, gain };
  }

  function switchScore(act, immediate = false) {
    currentAct = Math.max(1, Math.min(7, Number(act) || 1));
    if (!context || !master) return;
    const now = context.currentTime;
    const oldBus = sceneBus;
    const oldAmbience = ambience;
    if (oldBus) {
      oldBus.gain.cancelScheduledValues(now);
      oldBus.gain.setValueAtTime(Math.max(.0001, oldBus.gain.value), now);
      oldBus.gain.exponentialRampToValueAtTime(.0001, now + (immediate ? .05 : 1.35));
      window.setTimeout(() => {
        try { oldAmbience?.source.stop(); } catch (_) {}
        oldBus.disconnect();
      }, immediate ? 100 : 1550);
    }

    const score = scores[currentAct];
    sceneBus = context.createGain();
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = score.cutoff;
    filter.Q.value = .35;
    sceneBus.gain.setValueAtTime(.0001, now);
    sceneBus.gain.exponentialRampToValueAtTime(1, now + (immediate ? .08 : 1.5));
    sceneBus.connect(filter).connect(master);
    ambience = startAmbience(sceneBus, score, now);
    step = 0;
    bar = 0;
    nextNoteAt = now + .08;
  }

  function scheduleStep(score, when) {
    const secondsPerBeat = 60 / score.bpm;
    const chord = score.chords[bar % score.chords.length];
    if (step === 0) {
      const duration = secondsPerBeat * 3.8;
      chord.forEach((offset, index) => {
        playTone(sceneBus, midi(score.root + offset + 12), when, duration, index === 0 ? .025 : .018, score.wave, 1.1);
      });
      playTone(sceneBus, midi(score.root + chord[0] - 12), when, secondsPerBeat * 1.7, .034, "sine", .08);
    }
    if (step === 8) {
      playTone(sceneBus, midi(score.root + chord[0] - 12), when, secondsPerBeat * 1.35, .022, "sine", .12);
    }
    const note = score.melody[step];
    if (note !== null) {
      playTone(sceneBus, midi(score.root + note), when, secondsPerBeat * .72, currentAct === 4 ? .018 : .014, currentAct === 2 || currentAct === 6 ? "triangle" : "sine", .12);
    }
  }

  function schedule() {
    if (!context || context.state !== "running" || !enabled || !sceneBus) return;
    const score = scores[currentAct];
    const stepLength = 60 / score.bpm / 4;
    while (nextNoteAt < context.currentTime + .35) {
      scheduleStep(score, nextNoteAt);
      nextNoteAt += stepLength;
      step = (step + 1) % 16;
      if (step === 0) bar += 1;
    }
  }

  async function startMusic() {
    if (!enabled || !ensureContext()) return;
    window.clearTimeout(suspendTimer);
    try { await context.resume(); } catch (_) { return; }
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(.0001, master.gain.value), now);
    master.gain.exponentialRampToValueAtTime(.62, now + .9);
    nextNoteAt = Math.max(nextNoteAt, now + .04);
    setButtonState();
  }

  function stopMusic() {
    if (!context || !master) return;
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(.0001, master.gain.value), now);
    master.gain.exponentialRampToValueAtTime(.0001, now + .35);
    window.clearTimeout(suspendTimer);
    suspendTimer = window.setTimeout(() => context?.suspend(), 430);
  }

  button.addEventListener("click", (event) => {
    event.stopPropagation();
    enabled = !enabled;
    try { localStorage.setItem("one-day-music", enabled ? "on" : "off"); } catch (_) {}
    if (enabled) startMusic();
    else stopMusic();
    setButtonState();
  });

  const unlock = () => {
    if (enabled) startMusic();
  };
  document.addEventListener("pointerdown", unlock, { passive: true });
  document.addEventListener("keydown", unlock);

  const observer = new MutationObserver(() => {
    const act = Number(stage.dataset.act) || 1;
    if (act !== currentAct) switchScore(act);
  });
  observer.observe(stage, { attributes: true, attributeFilter: ["data-act"] });
  stage.addEventListener("one-day:act-change", (event) => {
    const act = Number(event.detail?.act);
    if (act && act !== currentAct) switchScore(act);
  });

  document.addEventListener("visibilitychange", () => {
    if (!context) return;
    if (document.hidden) context.suspend();
    else if (enabled) startMusic();
  });

  setButtonState();
})();
