// Makes src/water-levels.ts: random water trays, each solved the shortest way by a full search.
// Run: npx vite-node scripts/water-levels.mjs   (the same seed gives the same trays)
import { writeFileSync } from 'node:fs';
import { OPEN, parse, watered } from '../src/water.ts';

let seed = 20261229;
const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const int = k => Math.floor(rnd() * k), pick = a => a[int(a.length)];
const shapeOf = (a, b) => Object.keys(OPEN).find(k => OPEN[k].includes(a) && OPEN[k].includes(b) && a !== b);
const edge = (i, s, n) => (s === 0 ? i < n : s === 2 ? i >= n * n - n : s === 3 ? i % n === 0 : i % n === n - 1);

/** Fewest one-stone moves to any finished tray. */
export function solve(cells, n, from, to, limit = 24, cap = 500000) {
  const seen = new Set([cells.join(' ')]); let front = [cells];
  const done = c => watered(parse(c.join(' ')), n, from, to);
  if (done(cells)) return { best: 0, end: cells };
  for (let d = 1; d <= limit; d++) {
    const next = [];
    for (const b of front) {
      const g = b.indexOf('..');
      for (const s of [-n, n, -1, 1]) {
        const i = g + s;
        if (i < 0 || i >= n * n || (Math.abs(s) === 1 && Math.floor(i / n) !== Math.floor(g / n)) || b[i][1] === '#') continue;
        const c = b.slice(); c[g] = c[i]; c[i] = '..';
        const k = c.join(' '); if (seen.has(k)) continue;
        if (done(c)) return { best: d, end: c };
        seen.add(k); next.push(c);
      }
    }
    if (!next.length || seen.size > cap) return null;
    front = next;
  }
  return null;
}

function make({ n, len, fixed, buds, decoys }) {
  const ends = []; for (let i = 0; i < n * n; i++) for (let s = 0; s < 4; s++) if (edge(i, s, n)) ends.push([i, s]);
  const from = pick(ends.filter(e => e[1] === 3 || e[1] === 0)), path = [[from[0], from[1]]], cells = Array(n * n).fill(null);
  let at = from[0], side = from[1], to = null;
  for (let k = 0; k < 40 && !to; k++) {
    const outs = [0, 1, 2, 3].filter(o => { if (o === side) return false; if (edge(at, o, n)) return path.length === len; const j = at + [-n, 1, n, -1][o]; return !cells[j] && j !== from[0]; });
    if (!outs.length) return null; const o = pick(outs); cells[at] = shapeOf(side, o) + '.';
    if (edge(at, o, n)) { to = [at, o]; break; } if (path.length >= len) return null;
    at += [-n, 1, n, -1][o]; side = (o + 2) % 4; path.push([at, side]);
  }
  if (!to) return null;
  const on = path.map(p => p[0]), off = cells.map((c, i) => (c ? -1 : i)).filter(i => i >= 0); if (off.length < 2) return null;
  const free = on.slice(); for (let k = 0; k < buds; k++) { const i = free.splice(int(free.length), 1)[0]; cells[i] = shapeAt(path, i, on, to) + '*'; }
  on.forEach(i => { if (cells[i][1] !== '*') cells[i] = shapeAt(path, i, on, to) + '.'; });
  const gap = off.splice(int(off.length), 1)[0]; cells[gap] = '..';
  for (const i of off) cells[i] = (decoys-- > 0 ? pick(['-', '|', 'L', 'J', '7', 'r']) : 'o') + '.';
  for (let k = 0; k < fixed; k++) { const i = pick(cells.map((c, j) => (c[1] === '.' && c[0] !== '.' ? j : -1)).filter(j => j >= 0)); cells[i] = cells[i][0] + '#'; }
  let g = gap, last = -1;
  for (let k = 0; k < 160; k++) { const o = [-n, n, -1, 1].map(s => g + s).filter(i => i >= 0 && i < n * n && i !== last && (Math.floor(i / n) === Math.floor(g / n) || i % n === g % n) && cells[i][1] !== '#'); if (!o.length) return null; const i = pick(o); cells[g] = cells[i]; cells[i] = '..'; last = g; g = i; }
  return { n, cells, from, to };
}
function shapeAt(path, i, on, to) { const k = on.indexOf(i), out = k + 1 < path.length ? (path[k + 1][1] + 2) % 4 : to[1]; return shapeOf(path[k][1], out); }

const PLAN = [
  { n: 3, len: 3, fixed: 0, buds: 0, decoys: 0, best: [2, 2] }, { n: 3, len: 3, fixed: 0, buds: 0, decoys: 1, best: [4, 4] },
  { n: 3, len: 4, fixed: 0, buds: 0, decoys: 1, best: [6, 6] }, { n: 3, len: 4, fixed: 1, buds: 0, decoys: 2, best: [7, 8] },
  { n: 3, len: 5, fixed: 0, buds: 1, decoys: 1, best: [9, 9] }, { n: 3, len: 5, fixed: 1, buds: 1, decoys: 1, best: [11, 12] },
  { n: 4, len: 5, fixed: 0, buds: 0, decoys: 3, best: [9, 10] }, { n: 4, len: 5, fixed: 2, buds: 0, decoys: 4, best: [11, 12] },
  { n: 4, len: 6, fixed: 1, buds: 1, decoys: 3, best: [13, 13] }, { n: 4, len: 7, fixed: 0, buds: 2, decoys: 3, best: [14, 15] },
  { n: 4, len: 7, fixed: 2, buds: 2, decoys: 3, best: [16, 17] }, { n: 4, len: 8, fixed: 1, buds: 3, decoys: 2, best: [18, 20] },
];
if (!process.env.VITEST) {
const out = [];
for (const p of PLAN) {
  for (let t = 0; ; t++) {
    if (t > 40000) throw new Error('no tray for ' + JSON.stringify(p));
    const m = make(p); if (!m) continue;
    const s = solve(m.cells, m.n, m.from, m.to, p.best[1]); if (!s || s.best < p.best[0]) continue;
    out.push({ n: m.n, cells: m.cells.join(' '), done: s.end.join(' '), from: m.from, to: m.to, best: s.best }); console.log(out.length, s.best, m.cells.join(' '), m.from, m.to); break;
  }
}
writeFileSync('src/water-levels.ts', `// Made by scripts/water-levels.mjs. \`best\` is the fewest moves, found by a full search; \`done\` is one finished tray.\nimport type { WaterLevel } from './water';\nexport const WATER_LEVELS: WaterLevel[] = [\n${out.map(l => '  ' + JSON.stringify(l).replace(/"(\w+)":/g, '$1: ').replace(/,(\w)/g, ', $1').replace(/"/g, "'")).join(',\n')},\n];\n`);
}
