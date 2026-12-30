// Water trays: some stones have a channel carved in them. Slide them until water runs from the spring to the pool.
// Any run of channels that joins the two counts, so there is often more than one answer.
import { Tray } from './engine';
import { WATER_LEVELS } from './water-levels';

/** Sides of a stone: 0 up, 1 right, 2 down, 3 left. */
export const OPEN: Record<string, number[]> = { o: [], '-': [1, 3], '|': [0, 2], L: [0, 1], J: [0, 3], '7': [2, 3], r: [1, 2] };
export interface Cell { shape: string; fixed: boolean; bud: boolean }
/** `from` and `to` are [cell, side]: the tray edge where the water comes in and where it must leave. */
export interface WaterLevel { n: number; cells: string; done: string; from: [number, number]; to: [number, number]; best: number }

/** Two characters a cell: the shape (. is the gap), then # fixed to the tray, * a lotus bud that needs water, or . plain. */
export const parse = (cells: string): (Cell | null)[] => cells.split(' ').map(c => (c[0] === '.' ? null : { shape: c[0], fixed: c[1] === '#', bud: c[1] === '*' }));

/** The cells the water reaches, in order, and whether it gets to the pool. */
export function flow(board: (Cell | null)[], n: number, from: [number, number], to: [number, number]) {
  const wet: number[] = [];
  let [at, side] = from;
  for (;;) {
    const open = board[at] ? OPEN[board[at]!.shape] : [];
    if (!open.includes(side) || wet.includes(at)) return { wet, there: false };
    wet.push(at);
    const out = open[0] === side ? open[1] : open[0];
    if (at === to[0] && out === to[1]) return { wet, there: true };
    const r = Math.floor(at / n) + [-1, 0, 1, 0][out], c = (at % n) + [0, 1, 0, -1][out];
    if (r < 0 || c < 0 || r >= n || c >= n) return { wet, there: false };
    at = r * n + c; side = (out + 2) % 4;
  }
}
/** Finished when the water reaches the pool and every lotus bud on the tray is wet. */
export const watered = (board: (Cell | null)[], n: number, from: [number, number], to: [number, number]) => {
  const f = flow(board, n, from, to);
  return f.there && board.every((c, i) => !c?.bud || f.wet.includes(i));
};

export class WaterTray extends Tray {
  /** What stone number v looks like. Stones are numbered by where they start. */
  cells: (Cell | null)[] = [null];
  constructor(public level: WaterLevel) {
    super(level.n, 1, 1);
    this.tiles = parse(level.cells).map(c => (c ? this.cells.push(c) - 1 : 0));
  }
  get board() { return this.tiles.map(v => this.cells[v]); }
  get wet() { return flow(this.board, this.n, this.level.from, this.level.to).wet; }
  override get solved() { return watered(this.board, this.n, this.level.from, this.level.to); }
  override stuck(i: number) { return !!this.board[i]?.fixed; }
}

export const waterPars = (l: WaterLevel) => ({ three: Math.ceil(l.best * 1.5) + 1, two: l.best * 3 + 2 });
export { WATER_LEVELS };
