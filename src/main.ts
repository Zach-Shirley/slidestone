import './style.css';
import { Tray, pars, stars, type Dir } from './engine';
import { WATER_LEVELS, WaterTray, flow, parse, waterPars, type Cell, type WaterLevel } from './water';
import { CHANNELS, LILY, DROP, MURALS, MURAL_DEFS, RUNES } from './art';
import { getPrefs, setMusic, setSfx, sfx, unlock } from './audio';
import { load, save } from './storage';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
$('defs').innerHTML = MURAL_DEFS;

interface TrayDef { n: number; mural: number | null; name: string; water?: WaterLevel }
const TRAYS: TrayDef[] = [
  { n: 3, mural: null, name: 'Apprentice Runes' }, { n: 3, mural: 0, name: MURALS[0].name },
  { n: 4, mural: null, name: 'Adept Runes' }, { n: 4, mural: 1, name: MURALS[1].name },
  { n: 5, mural: null, name: 'Master Runes' }, { n: 5, mural: 2, name: MURALS[2].name },
  ...WATER_LEVELS.map((w, i) => ({ n: w.n, mural: null, name: `Water ${i + 1}`, water: w })),
];
const FIRST_WATER = TRAYS.findIndex(t => t.water);
/** The tray after this one in its own set, or -1 at the end of the set. */
const after = (i: number) => (i + 1 === FIRST_WATER || i + 1 === TRAYS.length ? -1 : i + 1);
const parsOf = (t: TrayDef) => (t.water ? waterPars(t.water) : pars(t.n));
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

const channelSvg = (c: Cell) => `<svg class="channel" viewBox="0 0 100 100" aria-hidden="true"><path class="bed" d="${CHANNELS[c.shape]}"/><path class="water" d="${CHANNELS[c.shape]}"/>${c.bud ? `<g class="lily">${LILY}</g>` : ''}</svg>`;
/** The drop and the lily that sit on the rim, where the water comes in and where it must go. */
function ports() {
  const w = TRAYS[idx].water; if (!w) return;
  const size = Math.max(26, Math.min(44, S * 0.4)), pad = Math.round((S * w.n + G * (w.n - 1)) / 36);
  ([['spring', w.from], ['pool', w.to]] as const).forEach(([id, [cell, side]]) => {
    const el = $(id), r = Math.floor(cell / w.n), c = cell % w.n, mid = (k: number) => pad + k * (S + G) + S / 2, out = S / 2 + size * 0.34;
    el.style.width = el.style.height = `${size}px`;
    el.style.left = `${mid(c) + [0, out, 0, -out][side] - size / 2}px`;
    el.style.top = `${mid(r) + [-out, 0, out, 0][side] - size / 2}px`;
  });
}

function fit() {
  const n = tray.n, wet = !!TRAYS[idx].water;
  const tipH = innerHeight > 520 ? 30 : 0;
  const W = Math.floor(Math.max(180, Math.min(innerWidth - (wet ? 84 : 44), innerHeight - (wet ? 176 : 146) - tipH, 560)));
  G = wet ? 2 : Math.max(3, Math.round(W / 70));
  S = (W - G * (n - 1)) / n;
  const t = $('tray');
  t.style.setProperty('--W', `${W}px`);
  t.style.setProperty('--S', `${S}px`);
  t.style.setProperty('--pad', `${Math.round(W / 36)}px`);
  $('peek').style.setProperty('--pad', `${Math.round(W / 36)}px`);
  $('peek').style.setProperty('--S', `${S}px`);
  place(true); ports();
}
addEventListener('resize', () => { if (!$('game').hidden) fit(); });

function build() {
  const t = $('tray'); t.innerHTML = ''; t.classList.remove('solved');
  const def = TRAYS[idx], n = def.n, w = tray instanceof WaterTray ? tray : null;
  $('game').classList.toggle('water', !!w);
  $('new-btn').textContent = w ? '↻ Start again' : '↻ New deal';
  stones = [];
  for (let v = 1; v < n * n; v++) {
    const b = document.createElement('button');
    b.type = 'button';
    const cell = w?.cells[v];
    b.className = 'stone' + (def.mural !== null ? ' mural' : '') + (cell ? ' carved' : '') + (cell?.fixed ? ' fixed' : '');
    b.innerHTML = cell ? channelSvg(cell) + (cell.fixed ? '<i class="bolts"></i>' : '') : def.mural !== null
      ? `${muralSvg(def.mural, n, v)}<span class="tag">${v}</span>`
      : `<svg class="rune" viewBox="0 0 16 16"><path d="${RUNES[(v * 5) % RUNES.length]}"/></svg><span class="num">${v}</span>`;
    b.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); act(() => tray.tap(tray.tiles.indexOf(v))); });
    b.addEventListener('click', e => { if (e.detail === 0) act(() => tray.tap(tray.tiles.indexOf(v))); });
    t.appendChild(b);
    stones[v] = b;
  }
  if (w) for (const [id, name, art] of [['spring', 'Spring', DROP], ['pool', 'Pool', LILY]]) { const p = document.createElement('div'); p.id = id; p.className = 'port'; p.setAttribute('role', 'img'); p.setAttribute('aria-label', name); p.innerHTML = `<svg viewBox="0 0 100 100">${art}</svg>`; t.appendChild(p); }
  // peek view
  $('peek').innerHTML = w ? `<div class="grid done" style="grid-template-columns:repeat(${n},1fr)">${parse(w.level.done).map((c, i) => (c ? `<span class="${flow(parse(w.level.done), n, w.level.from, w.level.to).wet.includes(i) ? 'wet' : ''}">${channelSvg(c)}</span>` : '<span class="gap"></span>')).join('')}</div>` : def.mural !== null
    ? `<svg viewBox="0 0 300 300" aria-hidden="true"><use href="#${MURALS[def.mural].id}"/></svg>`
    : `<div class="grid" style="grid-template-columns:repeat(${n},1fr)">${Array.from({ length: n * n }, (_, i) => i < n * n - 1 ? `<span>${i + 1}</span>` : '<span class="gap"></span>').join('')}</div>`;
  fit();
}
function place(instant = false) {
  const n = tray.n, w = tray instanceof WaterTray ? tray : null, wet = w?.wet ?? [];
  tray.tiles.forEach((v, i) => {
    if (!v) return;
    const el = stones[v];
    if (instant) el.style.transition = 'none';
    el.style.transform = `translate(${(i % n) * (S + G)}px, ${Math.floor(i / n) * (S + G)}px)`;
    el.classList.toggle('home', !w && v === i + 1);
    if (w) { const k = wet.indexOf(i); el.classList.toggle('wet', k >= 0); el.style.setProperty('--k', String(Math.max(0, k))); }
    el.classList.toggle('cursor', i === cursor);
    el.setAttribute('aria-label', w ? `${SAID[w.cells[v]!.shape]}${w.cells[v]!.bud ? ' with a lily bud' : ''}${w.cells[v]!.fixed ? ', fixed' : ''}${wet.includes(i) ? ', wet' : ''}` : `Stone ${v}${v === i + 1 ? ', home' : ''}`);
    if (instant) { void el.offsetWidth; el.style.transition = ''; }
  });
  if (w) $('pool').classList.toggle('wet', w.solved);
  $('moves').textContent = String(tray.moves);
}
const SAID: Record<string, string> = { o: 'Plain stone', '-': 'Channel left to right', '|': 'Channel up to down', L: 'Channel up to right', J: 'Channel up to left', '7': 'Channel left to down', r: 'Channel right to down' };
/** Stones that are right: home, or wet on a water tray. */
const good = () => (tray instanceof WaterTray ? tray.wet.length : tray.tiles.filter((v, i) => v && v === i + 1).length);

function act(fn: () => number) {
  if (done || $('game').hidden || anyOpen()) return;
  if (peekHeld) peek(false);
  const homeBefore = good();
  fn();
  for (const e of tray.drain()) {
    if (e.type === 'slide') {
      sfx('slide', e.count);
      if (!started) { started = performance.now(); timerId = window.setInterval(tick, 250); }
    } else if (e.type === 'bump') { sfx('bump'); const t = $('tray'); t.classList.remove('nudge'); void t.offsetWidth; t.classList.add('nudge'); }
    else if (e.type === 'solved') solved();
  }
  const homeAfter = good();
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
  const w = TRAYS[i].water;
  tray = w ? new WaterTray(w) : new Tray(TRAYS[i].n, (Math.random() * 1e9) | 0);
  hideAll();
  $('game').hidden = false;
  $('time').textContent = '0:00';
  const p = parsOf(TRAYS[i]);
  $('par').textContent = `${w ? `${TRAYS[i].name} · ` : ''}★★★ ≤ ${p.three}`;
  $('tip').textContent = w ? waterTip(i) : TRAYS[i].mural !== null ? 'Rebuild the mural. Tap Peek to see it finished.' : 'Put the stones in order, 1 to ' + (tray.n * tray.n - 1) + ', with the gap last.';
  if (!w) banner(`${TRAYS[i].n}×${TRAYS[i].n} · ${TRAYS[i].name}`);
  build();
}
/** What is new on this tray, or a reminder of the goal. */
function waterTip(i: number) {
  const has = (k: number, f: (c: Cell) => boolean) => parse(TRAYS[k].water!.cells).some(c => c && f(c)), first = (f: (c: Cell) => boolean) => has(i, f) && !TRAYS.some((t, k) => k < i && t.water && has(k, f));
  if (i === FIRST_WATER) return 'Tap stones to slide them. Make a channel for the water from the drop to the lily.';
  if (first(c => c.fixed)) return 'The dark stone with bolts cannot move. Work around it.';
  if (first(c => c.bud)) return 'The water must pass through the lily bud on its way.';
  return has(i, c => c.bud) ? 'Run the water through every lily bud to the lily on the rim.' : 'Run the water from the drop to the lily.';
}
function banner(text: string) { const b = $('banner'); b.textContent = text; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }

function solved() {
  done = true;
  clearInterval(timerId); tick();
  $('tray').classList.add('solved');
  sfx('solved');
  const p = parsOf(TRAYS[idx]), s = TRAYS[idx].water ? (tray.moves <= p.three ? 3 : tray.moves <= p.two ? 2 : 1) : stars(tray.n, tray.moves);
  const recs = store.recs; const prev = recs[idx];
  const isBest = !prev || tray.moves < prev.moves;
  recs[idx] = { stars: Math.max(prev?.stars || 0, s), moves: Math.min(prev?.moves ?? Infinity, tray.moves), time: Math.min(prev?.time ?? Infinity, Math.round(elapsed)) };
  store.recs = recs;
  if (isBest && prev) sfx('best');
  endTimer = window.setTimeout(() => {
    $('end-title').textContent = TRAYS[idx].water ? 'The water runs!' : TRAYS[idx].mural !== null ? 'Mural restored!' : 'Stones in order!';
    $('end-stars').innerHTML = '★'.repeat(s) + '<i>' + '★'.repeat(3 - s) + '</i>';
    $('end-text').innerHTML = `${tray.moves} move${tray.moves === 1 ? "" : "s"} in ${fmt(elapsed)}. ★★★ at ${p.three} or fewer, ★★ at ${p.two}.<br>` +
      (isBest ? (prev ? `New best! (was ${prev.moves})` : 'First solve!') : `Your best is ${prev!.moves} moves.`);
    $('end-primary').textContent = after(idx) >= 0 ? 'Next tray' : 'All trays';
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
let tab = load('slidestone.tab') === 'runes' ? 'runes' : 'water';
function pickTab(t: string) { tab = t; save('slidestone.tab', t); openTrays(); }
function openTrays() {
  clearInterval(timerId); clearTimeout(endTimer);
  $('game').hidden = true;
  $('stars-total').textContent = `★ ${totalStars()}/${TRAYS.length * 3}`;
  const grid = $('tray-grid'); grid.innerHTML = ''; grid.classList.toggle('water', tab === 'water');
  for (const t of ['water', 'runes']) $(`tab-${t}`).setAttribute('aria-pressed', String(t === tab));
  const recs = store.recs;
  TRAYS.forEach((T, i) => {
    if (!!T.water !== (tab === 'water')) return;
    const b = document.createElement('button');
    b.className = 'level'; b.type = 'button';
    const r = recs[i]; const s = r?.stars || 0;
    const mini = T.mural !== null
      ? `<span class="mini"><svg viewBox="0 0 300 300"><use href="#${MURALS[T.mural].id}"/></svg></span>`
      : `<span class="mini" style="grid-template-columns:repeat(${T.n},1fr)">${'<i></i>'.repeat(T.n * T.n - 1)}</span>`;
    if (T.water) b.innerHTML = `<b>${i - FIRST_WATER + 1}</b><span class="mini channels" style="grid-template-columns:repeat(${T.n},1fr)">${parse(T.water.cells).map(c => (c ? channelSvg(c) : '<i class="gap"></i>')).join('')}</span><span class="st">${'★'.repeat(s)}<i>${'★'.repeat(3 - s)}</i></span>`, b.setAttribute('aria-label', `${T.name}, ${s} of 3 stars`);
    else b.innerHTML = `${mini}<span>${T.name}</span><em>${T.n}×${T.n} · ${T.mural !== null ? 'mural' : 'numbers'}</em><span class="st">${'★'.repeat(s)}<i>${'★'.repeat(3 - s)}</i></span>${r ? `<em>best ${r.moves} moves · ${fmt(r.time)}</em>` : ''}`;
    b.addEventListener('click', () => { unlock(); sfx('click'); start(i); });
    grid.appendChild(b);
  });
  show('trays');
}

const click = (id: string, fn: () => void) => $(id).addEventListener('click', () => { unlock(); sfx('click'); fn(); });
// a first visit goes straight into the first water tray: it teaches itself in two moves
click('play', () => (Object.keys(store.recs).length ? openTrays() : start(FIRST_WATER)));
click('tab-water', () => pickTab('water'));
click('tab-runes', () => pickTab('runes'));
click('trays-back', openMenu);
click('how-btn', () => show('how'));
click('how-close', () => { save('slidestone.seenHow', '1'); openMenu(); });
click('menu-btn', () => { tab = TRAYS[idx].water ? 'water' : 'runes'; openTrays(); });
click('new-btn', () => start(idx));
click('end-primary', () => (after(idx) >= 0 ? start(after(idx)) : openTrays()));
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

openMenu();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}));
}

(window as unknown as Record<string, unknown>).__slide = {
  get tray() { return tray; },
  start,
  tapTile: (i: number) => act(() => tray.tap(i)),
};
