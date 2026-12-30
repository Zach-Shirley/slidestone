import { describe, expect, it } from 'vitest';
import { WATER_LEVELS, WaterTray, flow, parse, watered } from '../src/water';
// @ts-expect-error the level maker is a plain script
import { solve } from '../scripts/water-levels.mjs';

describe('water trays', () => {
  it('water follows the channels and stops where they do not meet', () => {
    const b = parse('-. -. 7. o. o. |. .. o. L.');
    expect(flow(b, 3, [0, 3], [8, 1])).toEqual({ wet: [0, 1, 2, 5, 8], there: true });
    expect(flow(b, 3, [0, 3], [6, 2]).there).toBe(false);
    b[1] = null;
    expect(flow(b, 3, [0, 3], [8, 1])).toEqual({ wet: [0], there: false });
  });
  it('a dry lily bud keeps the tray unfinished', () => {
    expect(watered(parse('-. -. -. o. o* o. .. o. o.'), 3, [0, 3], [2, 1])).toBe(false);
    expect(watered(parse('-. -* -. o. o. o. .. o. o.'), 3, [0, 3], [2, 1])).toBe(true);
  });
  it('every tray starts unfinished, can be finished, and lists its fewest moves', () => {
    WATER_LEVELS.forEach(l => {
      const cells = l.cells.split(' ');
      expect(cells.length).toBe(l.n * l.n);
      expect(new WaterTray(l).solved).toBe(false);
      expect(watered(parse(l.done), l.n, l.from, l.to)).toBe(true);
      expect(l.done.split(' ').sort()).toEqual(cells.slice().sort());
      expect(solve(cells, l.n, l.from, l.to)?.best).toBe(l.best);
      l.done.split(' ').forEach((c, i) => { if (c[1] === '#') expect(cells[i]).toBe(c); });
    });
  }, 60000);
  it('fixed stones hold the line they are in', () => {
    const t = new WaterTray({ n: 3, cells: '.. o# -. o. o. o. o. o. o.', done: '', from: [0, 3], to: [2, 1], best: 1 });
    expect(t.tap(2)).toBe(0); expect(t.push('left')).toBe(0); expect(t.tap(6)).toBe(2);
    expect(t.drain().map(e => e.type)).toEqual(['bump', 'bump', 'slide']);
  });
});
