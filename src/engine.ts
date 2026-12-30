// Slidestone rules: a square tray of rune stones with one empty spot.
// Slide stones into the gap until they read 1, 2, 3… in order with the gap last.

export type Dir = 'up' | 'down' | 'left' | 'right';
export const SIZES = [3, 4, 5] as const;
export type Event = { type: 'slide'; tiles: number[]; count: number } | { type: 'bump' } | { type: 'solved' };

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export const solvedBoard = (n: number) => [...Array.from({ length: n * n - 1 }, (_, i) => i + 1), 0];

/** True if this arrangement can be solved (standard inversion-parity rule). */
export function solvable(tiles: number[], n: number) {
  const list = tiles.filter(t => t !== 0);
  let inv = 0;
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (list[i] > list[j]) inv++;
  if (n % 2 === 1) return inv % 2 === 0;
  const gapRowFromBottom = n - Math.floor(tiles.indexOf(0) / n);
  return (inv + gapRowFromBottom) % 2 === 1;
}

/** How many stones are out of place (gap ignored). */
export function misplaced(tiles: number[]) {
  return tiles.reduce((a, t, i) => a + (t !== 0 && t !== i + 1 ? 1 : 0), 0);
}

export class Tray {
  tiles: number[];
  moves = 0;
  events: Event[] = [];
  constructor(public n: number, seed = Date.now(), shuffleSteps?: number) {
    this.tiles = solvedBoard(n);
    this.shuffle(rng(seed), shuffleSteps ?? n * n * 20);
  }
  get gap() { return this.tiles.indexOf(0); }
  get solved() { return this.tiles.every((t, i) => t === (i === this.tiles.length - 1 ? 0 : i + 1)); }

  /** A random walk of the gap from the solved tray, so every deal can be solved. */
  private shuffle(r: () => number, steps: number) {
    const n = this.n;
    do {
      let prev = -1;
      for (let s = 0; s < steps; s++) {
        const g = this.gap, gr = Math.floor(g / n), gc = g % n;
        const opts = [g - n, g + n, g - 1, g + 1].filter(i =>
          i >= 0 && i < n * n && i !== prev && (Math.floor(i / n) === gr || i % n === gc));
        const pick = opts[Math.floor(r() * opts.length)];
        this.tiles[g] = this.tiles[pick]; this.tiles[pick] = 0;
        prev = g;
      }
    } while (misplaced(this.tiles) < Math.min(n * n - 1, n * 2));
  }

  /** Stones that never slide (only some water trays have them). */
  stuck(_i: number) { return false; }

  /** Tap a stone: if it shares a row or column with the gap, it and the stones between slide over. */
  tap(i: number) {
    if (this.solved) return 0;
    const n = this.n, g = this.gap;
    const sameRow = Math.floor(i / n) === Math.floor(g / n), sameCol = i % n === g % n;
    if (i === g || (!sameRow && !sameCol)) { this.events.push({ type: 'bump' }); return 0; }
    const step = sameRow ? (i > g ? 1 : -1) : (i > g ? n : -n);
    for (let at = g; at !== i;) { at += step; if (this.stuck(at)) { this.events.push({ type: 'bump' }); return 0; } }
    const moved: number[] = [];
    let cur = g;
    while (cur !== i) {
      const nxt = cur + step;
      this.tiles[cur] = this.tiles[nxt]; this.tiles[nxt] = 0;
      moved.push(this.tiles[cur]);
      cur = nxt;
    }
    this.moves += moved.length;
    this.events.push({ type: 'slide', tiles: moved, count: moved.length });
    if (this.solved) this.events.push({ type: 'solved' });
    return moved.length;
  }

  /** Arrow keys move a stone into the gap: "up" slides the stone below the gap upward. */
  push(dir: Dir) {
    const n = this.n, g = this.gap, gr = Math.floor(g / n), gc = g % n;
    const from = dir === 'up' ? (gr < n - 1 ? g + n : -1)
      : dir === 'down' ? (gr > 0 ? g - n : -1)
      : dir === 'left' ? (gc < n - 1 ? g + 1 : -1)
      : (gc > 0 ? g - 1 : -1);
    if (from < 0) { this.events.push({ type: 'bump' }); return 0; }
    return this.tap(from);
  }

  drain() { const e = this.events; this.events = []; return e; }
}

/** Rough move targets for stars, scaled to the tray size. */
export function pars(n: number) {
  return n === 3 ? { three: 60, two: 120 } : n === 4 ? { three: 200, two: 360 } : { three: 450, two: 800 };
}
export function stars(n: number, moves: number) {
  const p = pars(n);
  return moves <= p.three ? 3 : moves <= p.two ? 2 : 1;
}
