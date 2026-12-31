import { describe, expect, it } from 'vitest';
import { SIZES, Tray, misplaced, solvable, solvedBoard, stars } from '../src/engine';
/** A board in solved order except 1 and 2 swapped, so it isn't 'solved' and taps still work. */
const nearly = (n: number) => { const b = solvedBoard(n); [b[0], b[1]] = [b[1], b[0]]; return b; };

describe('dealing', () => {
  it('every size deals a solvable, unsolved tray with each stone once', () => {
    for (const n of SIZES) for (let seed = 1; seed <= 40; seed++) {
      const t = new Tray(n, seed);
      expect([...t.tiles].sort((a, b) => a - b)).toEqual([...Array(n * n).keys()]);
      expect(solvable(t.tiles, n)).toBe(true);
      expect(t.solved).toBe(false);
      expect(misplaced(t.tiles)).toBeGreaterThanOrEqual(Math.min(n * n - 1, n * 2));
    }
  });
  it('the parity rule spots a swapped pair as unsolvable', () => {
    for (const n of SIZES) {
      const b = solvedBoard(n); [b[0], b[1]] = [b[1], b[0]];
      expect(solvable(b, n)).toBe(false);
      expect(solvable(solvedBoard(n), n)).toBe(true);
    }
  });
});

describe('sliding', () => {
  it('tapping a stone in the gap row slides the whole run and counts each stone', () => {
    const t = new Tray(4, 1);
    t.tiles = nearly(4); // gap at 15
    t.events = [];
    expect(t.tap(12)).toBe(3);   // bottom-left: 13,14,15 slide right
    expect(t.tiles.slice(12)).toEqual([0, 13, 14, 15]);
    expect(t.moves).toBe(3);
    expect(t.tap(0)).toBe(3);    // top-left: column slides down
    expect(t.tiles[0]).toBe(0);
    expect(t.tiles[12]).toBe(9);
  });
  it('tapping a stone off the gap lines does nothing', () => {
    const t = new Tray(3, 2);
    t.tiles = nearly(3);
    const before = [...t.tiles];
    expect(t.tap(0)).toBe(0);
    expect(t.tiles).toEqual(before);
    expect(t.drain().at(-1)?.type).toBe('bump');
  });
  it('arrow pushes move the neighbour into the gap, and bump at the edges', () => {
    const t = new Tray(3, 3);
    t.tiles = nearly(3); // gap bottom-right
    expect(t.push('up')).toBe(0);     // nothing below
    expect(t.push('down')).toBe(1);   // 6 slides down
    expect(t.tiles[8]).toBe(6);
    expect(t.push('right')).toBe(1);  // 5 slides right
    expect(t.tiles[5]).toBe(5);
    expect(t.gap).toBe(4);
  });
  it('putting the stones back in order reports solved', () => {
    const t = new Tray(3, 4);
    t.tiles = [1, 2, 3, 4, 5, 6, 7, 0, 8];
    t.events = [];
    t.push('left');
    expect(t.solved).toBe(true);
    expect(t.drain().map(e => e.type)).toEqual(['slide', 'solved']);
    expect(t.tap(0)).toBe(0); // no moves after solving
  });
});

describe('a real solve', () => {
  // Small breadth-first solver for 3×3 to prove deals are reachable through the game's own moves.
  function solve(t: Tray) {
    const key = (b: number[]) => b.join(',');
    const goal = key(solvedBoard(3));
    const seen = new Map<string, string | null>([[key(t.tiles), null]]);
    const q: number[][] = [t.tiles];
    for (let qi = 0; qi < q.length; qi++) {
      const b = q[qi];
      if (key(b) === goal) break;
      const g = b.indexOf(0);
      for (const d of [-3, 3, -1, 1]) {
        const i = g + d;
        if (i < 0 || i > 8 || (Math.abs(d) === 1 && Math.floor(i / 3) !== Math.floor(g / 3))) continue;
        const nb = [...b]; nb[g] = nb[i]; nb[i] = 0;
        const k = key(nb);
        if (!seen.has(k)) { seen.set(k, key(b)); q.push(nb); }
      }
    }
    const path: string[] = [];
    for (let k: string | null = goal; k; k = seen.get(k) ?? null) path.unshift(k);
    return path;
  }
  it('3×3 deals solve by tapping, with stars for a short solve', () => {
    for (let seed = 1; seed <= 5; seed++) {
      const t = new Tray(3, seed);
      const path = solve(t);
      for (let s = 1; s < path.length; s++) {
        const next = path[s].split(',').map(Number);
        t.tap(next.indexOf(0)); // the stone now in the gap's new spot was tapped
      }
      expect(t.solved).toBe(true);
      expect(t.moves).toBe(path.length - 1);
      expect(stars(3, t.moves)).toBe(3);
    }
  }, 60000); // the full search is slow on a busy computer
});
