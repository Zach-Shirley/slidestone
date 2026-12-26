import './style.css';
import { Tray, pars, stars, type Dir } from './engine';
import { MURALS, MURAL_DEFS, RUNES } from './art';
import { getPrefs, setMusic, setSfx, sfx, unlock } from './audio';
import { load, save } from './storage';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
$('defs').innerHTML = MURAL_DEFS;

interface TrayDef { n: number; mural: number | null; name: string }
const TRAYS: TrayDef[] = [
  { n: 3, mural: null, name: 'Apprentice Runes' }, { n: 3, mural: 0, name: MURALS[0].name },
  { n: 4, mural: null, name: 'Adept Runes' }, { n: 4, mural: 1, name: MURALS[1].name },
  { n: 5, mural: null, name: 'Master Runes' }, { n: 5, mural: 2, name: MURALS[2].name },
];
interface Rec { stars: number; moves: number; time: number }
const store = {
  get recs(): Record<number, Rec> { try { return JSON.parse(localStorage.getItem('slidestone.recs') || '{}'); } catch { return {}; } },
  set recs(v: Record<number, Rec>) { save('slidestone.recs', JSON.stringify(v)); },
};

let idx = 0;
let tray = new Tray(3, 1);
let stones: HTMLButtonElement[] = [];   // index = stone number (1..n²-1)
let S = 80, G = 6, started = 0, elapsed = 0, timerId = 0, endTimer = 0, hiddenAt = 0, done = false, cursor = -1;

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const muralSvg = (m: number, n: number, v: number) => {
  const cell = 300 / n, r = Math.floor((v - 1) / n), c = (v - 1) % n;
  return `<svg class="pic" viewBox="${c * cell} ${r * cell} ${cell} ${cell}" preserveAspectRatio="none" aria-hidden="true"><use href="#${MURALS[m].id}"/></svg>`;
};

function fit() {
  const n = tray.n;
  const tipH = innerHeight > 520 ? 30 : 0;
  const W = Math.floor(Math.max(180, Math.min(innerWidth - 44, innerHeight - 146 - tipH, 560)));
  G = Math.max(3, Math.round(W / 70));
  S = (W - G * (n - 1)) / n;
  const t = $('tray');
  t.style.setProperty('--W', `${W}px`);
  t.style.setProperty('--S', `${S}px`);
  t.style.setProperty('--pad', `${Math.round(W / 36)}px`);
  $('peek').style.setProperty('--pad', `${Math.round(W / 36)}px`);
  $('peek').style.setProperty('--S', `${S}px`);
  place(true);
}
addEventListener('resize', () => { if (!$('game').hidden) fit(); });

function build() {
  const t = $('tray'); t.innerHTML = ''; t.classList.remove('solved');
  const def = TRAYS[idx], n = def.n;
  stones = [];
  for (let v = 1; v < n * n; v++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'stone' + (def.mural !== null ? ' mural' : '');
    b.innerHTML = def.mural !== null
      ? `${muralSvg(def.mural, n, v)}<span class="tag">${v}</span>`
      : `<svg class="rune" viewBox="0 0 16 16"><path d="${RUNES[(v * 5) % RUNES.length]}"/></svg><span class="num">${v}</span>`;
    b.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); act(() => tray.tap(tray.tiles.indexOf(v))); });
    b.addEventListener('click', e => { if (e.detail === 0) act(() => tray.tap(tray.tiles.indexOf(v))); });
    t.appendChild(b);
    stones[v] = b;
  }
  // peek view
  $('peek').innerHTML = def.mural !== null
    ? `<svg viewBox="0 0 300 300" aria-hidden="true"><use href="#${MURALS[def.mural].id}"/></svg>`
    : `<div class="grid" style="grid-template-columns:repeat(${n},1fr)">${Array.from({ length: n * n }, (_, i) => i < n * n - 1 ? `<span>${i + 1}</span>` : '<span class="gap"></span>').join('')}</div>`;
  fit();
}
function place(instant = false) {
  const n = tray.n;
  tray.tiles.forEach((v, i) => {
    if (!v) return;
    const el = stones[v];
    if (instant) el.style.transition = 'none';
    el.style.transform = `translate(${(i % n) * (S + G)}px, ${Math.floor(i / n) * (S + G)}px)`;
    el.classList.toggle('home', v === i + 1);
    el.classList.toggle('cursor', i === cursor);
    el.setAttribute('aria-label', `Stone ${v}${v === i + 1 ? ', home' : ''}`);
    if (instant) { void el.offsetWidth; el.style.transition = ''; }
  });
  $('moves').textContent = String(tray.moves);
}

function act(fn: () => number) {
  if (done || $('game').hidden || anyOpen()) return;
  if (peekHeld) peek(false);
  const homeBefore = tray.tiles.filter((v, i) => v && v === i + 1).length;
  fn();
  for (const e of tray.drain()) {
    if (e.type === 'slide') {
      sfx('slide', e.count);
      if (!started) { started = performance.now(); timerId = window.setInterval(tick, 250); }
    } else if (e.type === 'bump') { sfx('bump'); const t = $('tray'); t.classList.remove('nudge'); void t.offsetWidth; t.classList.add('nudge'); }
    else if (e.type === 'solved') solved();
  }
  const homeAfter = tray.tiles.filter((v, i) => v && v === i + 1).length;
  if (homeAfter > homeBefore && !done) sfx('home');
  place();
}
function tick() { elapsed = (performance.now() - started) / 1000; $('time').textContent = fmt(elapsed); }
// time spent in another tab doesn't count
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = performance.now(); return; }
  if (started && !done && hiddenAt) { started += performance.now() - Math.max(hiddenAt, started); tick(); }
  hiddenAt = 0;
});

function start(i: number) {
  idx = i; done = false; started = 0; elapsed = 0; cursor = -1;
  clearInterval(timerId); clearTimeout(endTimer);
  tray = new Tray(TRAYS[i].n, (Math.random() * 1e9) | 0);
  hideAll();
  $('game').hidden = false;
  $('time').textContent = '0:00';
  const p = pars(tray.n);
  $('par').textContent = `★★★ ≤ ${p.three}`;
  $('tip').textContent = TRAYS[i].mural !== null ? 'Rebuild the mural. Tap Peek to see it finished.' : 'Put the stones in order, 1 to ' + (tray.n * tray.n - 1) + ', with the gap last.';
  banner(`${TRAYS[i].n}×${TRAYS[i].n} · ${TRAYS[i].name}`);
  build();
}
function banner(text: string) { const b = $('banner'); b.textContent = text; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }

function solved() {
  done = true;
  clearInterval(timerId); tick();
  $('tray').classList.add('solved');
  sfx('solved');
  const s = stars(tray.n, tray.moves);
  const recs = store.recs; const prev = recs[idx];
  const isBest = !prev || tray.moves < prev.moves;
  recs[idx] = { stars: Math.max(prev?.stars || 0, s), moves: Math.min(prev?.moves ?? Infinity, tray.moves), time: Math.min(prev?.time ?? Infinity, Math.round(elapsed)) };
  store.recs = recs;
  if (isBest && prev) sfx('best');
  const p = pars(tray.n);
  endTimer = window.setTimeout(() => {
    $('end-title').textContent = TRAYS[idx].mural !== null ? 'Mural restored!' : 'Stones in order!';
    $('end-stars').innerHTML = '★'.repeat(s) + '<i>' + '★'.repeat(3 - s) + '</i>';
    $('end-text').innerHTML = `${tray.moves} move${tray.moves === 1 ? "" : "s"} in ${fmt(elapsed)}. ★★★ at ${p.three} or fewer, ★★ at ${p.two}.<br>` +
      (isBest ? (prev ? `New best! (was ${prev.moves})` : 'First solve!') : `Your best is ${prev!.moves} moves.`);
    $('end-primary').textContent = idx + 1 < TRAYS.length ? 'Next tray' : 'All trays';
    show('end');
  }, 1300);
}

// ---------- peek ----------
// A tap shows the finished tray for a moment (tap again to hide); holding shows it until you let go.
let peekHeld = false, peekDown = 0, peekTimer = 0;
function peek(on: boolean) {
  clearTimeout(peekTimer);
  if (done && on) return;
  peekHeld = on; $('peek').hidden = !on;
  $('peek-btn').classList.toggle('on', on);
}
const pb = $('peek-btn');
pb.addEventListener('pointerdown', e => {
  e.preventDefault(); unlock();
  if (peekHeld) { peek(false); peekDown = 0; return; }
  peek(true); peekDown = performance.now();
});
pb.addEventListener('pointerup', () => {
  if (!peekDown) return;
  if (performance.now() - peekDown > 350) peek(false);
  else peekTimer = window.setTimeout(() => peek(false), 2000);
  peekDown = 0;
});
pb.addEventListener('pointercancel', () => { peekDown = 0; peek(false); });
pb.addEventListener('click', e => { if (e.detail === 0) { peek(!peekHeld); if (peekHeld) peekTimer = window.setTimeout(() => peek(false), 2000); } });

// ---------- overlays ----------
const OVERLAYS = ['menu', 'trays', 'how', 'end'];
const anyOpen = () => OVERLAYS.some(o => !$(o).hidden);
function show(id: string) {
  for (const o of OVERLAYS) $(o).hidden = o !== id;
  if (id === 'end') (document.activeElement as HTMLElement | null)?.blur();
  else ($(id).querySelector('button') as HTMLElement | null)?.focus({ preventScroll: true });
  ($(id).querySelector('.panel') as HTMLElement).scrollTop = 0;
}
function hideAll() { for (const o of OVERLAYS) $(o).hidden = true; }
function syncToggles() {
  const p = getPrefs();
  $('music-btn').setAttribute('aria-pressed', String(p.music)); $('music-btn').textContent = `♪ Music: ${p.music ? 'On' : 'Off'}`;
  $('sfx-btn').setAttribute('aria-pressed', String(p.sfx)); $('sfx-btn').textContent = `🔊 Sound: ${p.sfx ? 'On' : 'Off'}`;
}
const totalStars = () => Object.values(store.recs).reduce((a, r) => a + (r.stars || 0), 0);
function openMenu() {
  clearInterval(timerId); clearTimeout(endTimer);
  $('game').hidden = true;
  const solvedCount = Object.keys(store.recs).length;
  $('records').textContent = solvedCount ? `★ ${totalStars()}/${TRAYS.length * 3} · ${solvedCount} of ${TRAYS.length} trays solved` : '';
  syncToggles();
  show('menu');
}
function openTrays() {
  clearInterval(timerId); clearTimeout(endTimer);
  $('game').hidden = true;
  $('stars-total').textContent = `★ ${totalStars()}/${TRAYS.length * 3}`;
  const grid = $('tray-grid'); grid.innerHTML = '';
  const recs = store.recs;
  TRAYS.forEach((T, i) => {
    const b = document.createElement('button');
    b.className = 'level'; b.type = 'button';
    const r = recs[i]; const s = r?.stars || 0;
    const mini = T.mural !== null
      ? `<span class="mini"><svg viewBox="0 0 300 300"><use href="#${MURALS[T.mural].id}"/></svg></span>`
      : `<span class="mini" style="grid-template-columns:repeat(${T.n},1fr)">${'<i></i>'.repeat(T.n * T.n - 1)}</span>`;
    b.innerHTML = `${mini}<span>${T.name}</span><em>${T.n}×${T.n} · ${T.mural !== null ? 'mural' : 'numbers'}</em><span class="st">${'★'.repeat(s)}<i>${'★'.repeat(3 - s)}</i></span>${r ? `<em>best ${r.moves} moves · ${fmt(r.time)}</em>` : ''}`;
    b.addEventListener('click', () => { unlock(); sfx('click'); start(i); });
    grid.appendChild(b);
  });
  show('trays');
}

const click = (id: string, fn: () => void) => $(id).addEventListener('click', () => { unlock(); sfx('click'); fn(); });
click('play', openTrays);
click('trays-back', openMenu);
click('how-btn', () => show('how'));
click('how-close', () => { save('slidestone.seenHow', '1'); openMenu(); });
click('menu-btn', openTrays);
click('new-btn', () => start(idx));
click('end-primary', () => (idx + 1 < TRAYS.length ? start(idx + 1) : openTrays()));
click('end-again', () => start(idx));
click('end-secondary', openTrays);
$('music-btn').addEventListener('click', () => { unlock(); setMusic(!getPrefs().music); syncToggles(); });
$('sfx-btn').addEventListener('click', () => { unlock(); setSfx(!getPrefs().sfx); syncToggles(); sfx('click'); });

// ---------- keyboard ----------
const DIRS: Record<string, Dir> = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
addEventListener('keydown', e => {
  unlock();
  const k = e.key.toLowerCase();
  if (k === 'escape') {
    if (!$('how').hidden) { save('slidestone.seenHow', '1'); return openMenu(); }
    if (!$('trays').hidden) return openMenu();
    if (!$('game').hidden || !$('end').hidden) return openTrays();
    return;
  }
  if (!$('end').hidden) {
    if (k === 'enter' && document.activeElement === document.body) { e.preventDefault(); $('end-primary').click(); }
    return;
  }
  if (anyOpen() || $('game').hidden) return;
  if (k in DIRS) { e.preventDefault(); act(() => tray.push(DIRS[k])); }
  else if ((k === ' ' || k === 'h') && !e.repeat) { e.preventDefault(); peek(true); }
  else if (k === 'n') start(idx);
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); if ((k === ' ' || k === 'h') && peekHeld) peek(false); });

if (!load('slidestone.seenHow')) show('how'); else openMenu();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}));
}

(window as unknown as Record<string, unknown>).__slide = {
  get tray() { return tray; },
  start,
  tapTile: (i: number) => act(() => tray.tap(i)),
};
