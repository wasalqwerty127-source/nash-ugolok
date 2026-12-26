const SOUND_STORAGE_KEY = "nash_ugolok_sound_enabled_v1";

const CUSTOM_SOUND_FILES = {
  meow: "./sounds/meow.mp3",
  meowLong: "./sounds/meow-long.mp3",
  purr: "./sounds/purr.mp3",
  crunch: "./sounds/crunch.mp3",
  sip: "./sounds/sip.mp3",
  snore: "./sounds/snore.mp3",
  win: "./sounds/win.mp3",
  unlock: "./sounds/unlock.mp3"
};

let audioCtx = null;
let masterOut = null;
let lastScratchAt = 0;
let preloadStarted = false;
let playSessionId = 0;
let activeSources = [];

const rawBuffers = new Map();
const decodedBuffers = new Map();
const decodingPromises = new Map();

function getEngine() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2200;
    filter.Q.value = 0.6;

    const gain = audioCtx.createGain();
    gain.gain.value = 0.65;

    filter.connect(gain);
    gain.connect(audioCtx.destination);
    masterOut = filter;
  }

  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return { ctx: audioCtx, out: masterOut };
}

function registerSource(node, gain) {
  const entry = { node, gain };
  activeSources.push(entry);
  node.onended = () => {
    activeSources = activeSources.filter((item) => item !== entry);
  };
}

export function stopAllSounds() {
  playSessionId += 1;
  if (!activeSources.length) return;

  const list = activeSources;
  activeSources = [];
  const now = audioCtx ? audioCtx.currentTime : 0;

  list.forEach(({ node, gain }) => {
    try {
      if (gain && audioCtx) {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value || 0.0001), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);
      }
      node.stop(audioCtx ? now + 0.02 : 0);
    } catch {
      // Источник уже завершился
    }
  });
}

function preloadCustomFiles() {
  if (preloadStarted || typeof window === "undefined") return;
  preloadStarted = true;

  Object.entries(CUSTOM_SOUND_FILES).forEach(async ([key, url]) => {
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const type = res.headers.get("content-type") || "";
      if (type.includes("text/html")) return;
      const arr = await res.arrayBuffer();
      if (arr.byteLength > 100) rawBuffers.set(key, arr);
    } catch {
      // Файл не загружен — используем мягкий встроенный звук
    }
  });
}

preloadCustomFiles();

function startBuffer(ctx, buffer, sessionId) {
  if (sessionId !== playSessionId) return;
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  src.buffer = buffer;
  gain.gain.setValueAtTime(0.55, ctx.currentTime);
  src.connect(gain);
  gain.connect(ctx.destination);
  registerSource(src, gain);
  src.start();
}

function tryPlayCustom(name, ctx, sessionId) {
  const ready = decodedBuffers.get(name);
  if (ready) {
    startBuffer(ctx, ready, sessionId);
    return true;
  }

  const pending = decodingPromises.get(name);
  if (pending) {
    pending.then((buf) => {
      if (buf) startBuffer(ctx, buf, sessionId);
    });
    return true;
  }

  const raw = rawBuffers.get(name);
  if (raw) {
    rawBuffers.delete(name);
    const promise = ctx
      .decodeAudioData(raw.slice(0))
      .then((buf) => {
        decodedBuffers.set(name, buf);
        decodingPromises.delete(name);
        return buf;
      })
      .catch(() => {
        decodingPromises.delete(name);
        return null;
      });
    decodingPromises.set(name, promise);
    promise.then((buf) => {
      if (buf) startBuffer(ctx, buf, sessionId);
    });
    return true;
  }
  return false;
}

export function isSoundEnabled() {
  try {
    const raw = localStorage.getItem(SOUND_STORAGE_KEY);
    return raw === null ? true : raw === "1";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // Игнорируем ограничения приватного режима
  }
  if (!enabled) stopAllSounds();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("nash-sound-change", { detail: enabled }));
  }
}

export function toggleSound() {
  const next = !isSoundEnabled();
  setSoundEnabled(next);
  if (next) playSound("chime");
  return next;
}

function playKalimba(ctx, out, { freq, start = 0, dur = 0.36, vol = 0.14, slideTo }) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();
  const overGain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur * 0.7);

  overtone.type = "sine";
  overtone.frequency.setValueAtTime(freq * 2, t0);

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  overGain.gain.setValueAtTime(0.0001, t0);
  overGain.gain.linearRampToValueAtTime(vol * 0.16, t0 + 0.008);
  overGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.45);

  osc.connect(gain);
  overtone.connect(overGain);
  gain.connect(out);
  overGain.connect(out);

  registerSource(osc, gain);
  registerSource(overtone, overGain);

  osc.start(t0);
  overtone.start(t0);
  osc.stop(t0 + dur + 0.03);
  overtone.stop(t0 + dur + 0.03);
}

function playWoodPop(ctx, out, { f1 = 420, f2 = 190, start = 0, dur = 0.06, vol = 0.11 }) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(f1, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(50, f2), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(out);
  registerSource(osc, gain);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function playSoftBrush(ctx, out, { start = 0, dur = 0.07, vol = 0.03, freq = 850 }) {
  const t0 = ctx.currentTime + start;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.6;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(freq, t0);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(lp);
  lp.connect(gain);
  gain.connect(out);
  registerSource(src, gain);
  src.start(t0);
}

const BOX_NOTES = [523.25, 659.25, 783.99, 1046.5];

export function playSound(name, arg) {
  if (!isSoundEnabled()) return;
  const engine = getEngine();
  if (!engine) return;
  const { ctx, out } = engine;

  if (name === "scratch") {
    const now = Date.now();
    if (now - lastScratchAt < 110) return;
    lastScratchAt = now;
  }

  stopAllSounds();
  const sessionId = playSessionId;

  if (tryPlayCustom(name, ctx, sessionId)) return;

  switch (name) {
    case "tap":
      playWoodPop(ctx, out, { f1: 520, f2: 260, dur: 0.045, vol: 0.08 });
      break;
    case "meow":
      playKalimba(ctx, out, { freq: 587.33, slideTo: 783.99, start: 0, dur: 0.18, vol: 0.13 });
      playKalimba(ctx, out, { freq: 783.99, slideTo: 659.25, start: 0.11, dur: 0.24, vol: 0.11 });
      break;
    case "meowLong":
      playKalimba(ctx, out, { freq: 523.25, slideTo: 659.25, start: 0, dur: 0.2, vol: 0.12 });
      playKalimba(ctx, out, { freq: 659.25, slideTo: 880, start: 0.13, dur: 0.28, vol: 0.12 });
      break;
    case "purr":
      [0, 0.14, 0.28].forEach((offset) => {
        playKalimba(ctx, out, { freq: 146.83, slideTo: 130.81, start: offset, dur: 0.18, vol: 0.09 });
      });
      break;
    case "crunch":
      playWoodPop(ctx, out, { f1: 680, f2: 240, start: 0, dur: 0.055, vol: 0.12 });
      playWoodPop(ctx, out, { f1: 760, f2: 260, start: 0.11, dur: 0.055, vol: 0.1 });
      playWoodPop(ctx, out, { f1: 620, f2: 220, start: 0.22, dur: 0.06, vol: 0.09 });
      break;
    case "sip":
      playWoodPop(ctx, out, { f1: 310, f2: 590, start: 0, dur: 0.09, vol: 0.1 });
      playWoodPop(ctx, out, { f1: 360, f2: 660, start: 0.13, dur: 0.09, vol: 0.09 });
      break;
    case "snore":
      playKalimba(ctx, out, { freq: 220, slideTo: 185, start: 0, dur: 0.45, vol: 0.07 });
      break;
    case "jump":
      playWoodPop(ctx, out, { f1: 290, f2: 640, dur: 0.13, vol: 0.11 });
      break;
    case "pop":
      playWoodPop(ctx, out, { f1: 440, f2: 820, dur: 0.075, vol: 0.12 });
      break;
    case "chime":
      playKalimba(ctx, out, { freq: 783.99, start: 0, dur: 0.26, vol: 0.1 });
      playKalimba(ctx, out, { freq: 1046.5, start: 0.07, dur: 0.32, vol: 0.09 });
      break;
    case "oops":
      playWoodPop(ctx, out, { f1: 260, f2: 180, start: 0, dur: 0.1, vol: 0.11 });
      playWoodPop(ctx, out, { f1: 200, f2: 140, start: 0.1, dur: 0.14, vol: 0.1 });
      break;
    case "win":
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        playKalimba(ctx, out, { freq: f, start: i * 0.085, dur: 0.42, vol: 0.12 })
      );
      break;
    case "scratch":
      playSoftBrush(ctx, out, { dur: 0.06, vol: 0.028, freq: 780 });
      break;
    case "stepComplete":
      [587.33, 739.99, 880, 1174.66].forEach((f, i) =>
        playKalimba(ctx, out, { freq: f, start: i * 0.08, dur: 0.44, vol: 0.11 })
      );
      break;
    case "note": {
      const freq = BOX_NOTES[Number(arg) % BOX_NOTES.length] || 523.25;
      playKalimba(ctx, out, { freq, dur: 0.5, vol: 0.15 });
      break;
    }
    case "lockClick":
      playWoodPop(ctx, out, { f1: 540, f2: 220, dur: 0.03, vol: 0.07 });
      break;
    case "unlock":
      [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((f, i) =>
        playKalimba(ctx, out, { freq: f, start: i * 0.095, dur: 0.65, vol: 0.12 })
      );
      break;
    default:
      break;
  }
}
