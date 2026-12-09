// Sound effects with Web Audio (low latency, many at once) + looping background music.
import { getProfile } from "./store.js";

const NAMES = ["tap", "correct", "wrong", "tick", "coin", "splash", "levelup", "finish", "badge", "combo", "alarm"];
let ctx = null;
const buffers = {};
let loading = null;
let music = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function loadAll() {
  if (loading) return loading;
  const c = ensureCtx();
  if (!c) return Promise.resolve();
  loading = Promise.all(
    NAMES.map(async (n) => {
      try {
        const res = await fetch(`/sounds/${n}.mp3`);
        const arr = await res.arrayBuffer();
        buffers[n] = await new Promise((ok, fail) => c.decodeAudioData(arr, ok, fail));
      } catch {
        /* missing sound is not fatal */
      }
    })
  );
  return loading;
}

/** Call from the first user gesture (browsers block audio before that). */
export function unlockAudio() {
  ensureCtx();
  loadAll();
  syncMusic();
}

export function play(name, volume = 0.8) {
  if (!getProfile().soundOn) return;
  const c = ensureCtx();
  if (!c) return;
  const go = () => {
    const b = buffers[name];
    if (!b) return;
    const src = c.createBufferSource();
    const gain = c.createGain();
    gain.gain.value = volume;
    src.buffer = b;
    src.connect(gain).connect(c.destination);
    src.start();
  };
  if (buffers[name]) go();
  else loadAll().then(go);
}

export function syncMusic() {
  const on = getProfile().musicOn;
  if (on) {
    if (!music) {
      music = new Audio("/sounds/bgm_loop.mp3");
      music.loop = true;
      music.volume = 0.25;
    }
    music.play().catch(() => {});
  } else if (music) {
    music.pause();
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!music) return;
    if (document.hidden) music.pause();
    else if (getProfile().musicOn) music.play().catch(() => {});
  });
}
