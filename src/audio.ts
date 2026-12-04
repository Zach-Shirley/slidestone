// All sound is synthesised with Web Audio: no audio files.
// Music: an original, slow wooden-marimba tune in D dorian over a soft temple drone.

let ctx: AudioContext | null = null;
let master: GainNode, sfxBus: GainNode, musicBus: GainNode, verb: ConvolverNode;
const KEY = 'slidestone';
const prefs = { music: localStorage.getItem(`${KEY}.music`) !== '0', sfx: localStorage.getItem(`${KEY}.sfx`) !== '0' };
const MUSIC_VOL = 0.32;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.85; master.connect(ctx.destination);
  verb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.5, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5); }
  verb.buffer = buf;
  const wet = ctx.createGain(); wet.gain.value = 0.4; verb.connect(wet).connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = prefs.sfx ? 0.8 : 0; sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.gain.value = prefs.music ? MUSIC_VOL : 0; musicBus.connect(master); musicBus.connect(verb);
  return ctx;
}
export function unlock() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
  if (c && !timer) startMusic();
}
export const getPrefs = () => ({ ...prefs });
export function setMusic(on: boolean) {
  prefs.music = on; localStorage.setItem(`${KEY}.music`, on ? '1' : '0');
  if (ctx) musicBus.gain.setTargetAtTime(on ? MUSIC_VOL : 0, ctx.currentTime, 0.1);
}
export function setSfx(on: boolean) {
  prefs.sfx = on; localStorage.setItem(`${KEY}.sfx`, on ? '1' : '0');
  if (ctx) sfxBus.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.05);
}

const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);
function tone(bus: AudioNode, t: number, f: number, vol: number, dur: number, type: OscillatorType = 'sine', f2?: number) {
  const c = ctx!;
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus); o.start(t); o.stop(t + dur + 0.05);
}
// music-box tine: sine plus a bright, fast-decaying overtone
function tine(bus: AudioNode, t: number, f: number, vol: number) {
  tone(bus, t, f, vol, 1.4, 'sine');
  tone(bus, t, f * 4.02, vol * 0.25, 0.25, 'sine');
}
function noiseHit(t: number, vol: number, dur: number, freq: number) {
  const c = ctx!;
  const b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = c.createBufferSource(); n.buffer = b;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f).connect(g).connect(sfxBus); n.start(t);
}

export type Sfx = 'slide' | 'bump' | 'solved' | 'click' | 'best' | 'home';
export function sfx(kind: Sfx, count = 1) {
  const c = ensure(); if (!c || !prefs.sfx) return;
  const t = c.currentTime + 0.005;
  switch (kind) {
    case 'slide':
      for (let i = 0; i < Math.min(count, 5); i++) {
        noiseHit(t + i * 0.035, 0.05, 0.07, 700 + i * 60);
        tone(sfxBus, t + i * 0.035 + 0.05, 140 + i * 8, 0.07, 0.08, 'triangle', 90);
      }
      break;
    case 'bump': tone(sfxBus, t, 110, 0.08, 0.12, 'sine', 70); break;
    case 'home': tine(sfxBus, t, mtof(86), 0.03); break;
    case 'solved': [62, 69, 74, 77, 81, 86].forEach((m, i) => tine(sfxBus, t + i * 0.09, mtof(m), 0.07)); tone(sfxBus, t, mtof(38), 0.12, 1.6, 'sine'); break;
    case 'best': [74, 78, 81, 86].forEach((m, i) => tine(sfxBus, t + 0.6 + i * 0.1, mtof(m), 0.07)); break;
    case 'click': tone(sfxBus, t, mtof(74), 0.05, 0.08, 'triangle'); break;
  }
}

// ---- music: 3/4 at 72 BPM, eighth-note grid, D dorian ----
let timer = 0, step = 0, next = 0;
const E8 = 60 / 72 / 2;
function marimba(t: number, f: number, v: number) { tone(musicBus, t, f, v, 0.6, 'sine'); tone(musicBus, t, f * 4, v * 0.15, 0.06, 'sine'); }
// Dm – C – Bb – C (bars of 6 eighths)
const ROOTS = [50, 48, 46, 48];
const PAT = [0, 7, 12, 15, 12, 7];
const MEL = [
  [74, -1, 77, -1, 76, 74], [72, -1, -1, -1, 69, -1],
  [70, -1, 74, -1, 72, 70], [69, -1, -1, -1, -1, -1],
  [74, -1, 77, 79, 81, -1], [79, -1, 76, -1, 72, -1],
  [74, -1, 70, -1, 69, 67], [69, -1, -1, -1, -1, -1],
];
function scheduleStep(t: number, s: number) {
  const bar = Math.floor(s / 6), pos = s % 6, cyc = Math.floor(bar / 8);
  const r = ROOTS[bar % 4];
  const third = r === 46 ? 16 : r === 48 ? 16 : 15;
  marimba(t, mtof(r + (PAT[pos] === 15 ? third : PAT[pos])), pos === 0 ? 0.045 : 0.025);
  if (pos === 0) tone(musicBus, t, mtof(r - 12), 0.07, E8 * 6.5, 'sine');
  if (bar % 8 === 0 && pos === 0) tone(musicBus, t, mtof(38), 0.03, E8 * 48, 'triangle');
  const n = MEL[bar % 8][pos];
  if (cyc % 2 === 1 && n > 0) marimba(t, mtof(n), 0.04);
}
function startMusic() {
  const c = ctx!;
  next = c.currentTime + 0.1;
  timer = window.setInterval(() => {
    if (c.state !== 'running') return;
    while (next < c.currentTime + 0.25) { scheduleStep(next, step++); next += E8; }
  }, 40);
}
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend(); else { ctx.resume(); next = ctx.currentTime + 0.1; }
});
