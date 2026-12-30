// Made by scripts/water-levels.mjs. `best` is the fewest moves, found by a full search; `done` is one finished tray.
import type { WaterLevel } from './water';
export const WATER_LEVELS: WaterLevel[] = [
  {n: 3, cells: '.. J. o. r. o. o. J. o. o.', done: 'r. J. o. J. o. o. .. o. o.', from: [3, 3], to: [1, 0], best: 2},
  {n: 3, cells: '|. 7. 7. o. o. .. |. o. o.', done: '7. .. 7. |. o. o. |. o. o.', from: [0, 3], to: [6, 2], best: 4},
  {n: 3, cells: '7. o. .. J. o. -. o. r. -.', done: '.. o. -. 7. o. -. J. o. r.', from: [6, 3], to: [3, 3], best: 6},
  {n: 3, cells: '|. o. o. -. J. r. J# .. r.', done: '-. |. o. r. J. o. J# .. r.', from: [1, 0], to: [6, 3], best: 8},
  {n: 3, cells: '7. L. 7. .. r. |. o. J* o.', done: '7. L. 7. o. r. J* o. |. ..', from: [1, 0], to: [7, 2], best: 9},
  {n: 3, cells: 'r. L. J* |. o. .. 7. |. o#', done: 'r. J* .. |. |. o. L. 7. o#', from: [1, 0], to: [7, 2], best: 11},
  {n: 4, cells: 'o. r. 7. o. o. r. o. o. -. .. J. 7. o. -. o. |.', done: 'o. r. 7. o. o. r. o. o. o. J. .. |. -. -. 7. o.', from: [12, 3], to: [14, 2], best: 9},
  {n: 4, cells: '-# o. o. -# o. -. o. J. -. J. o. o. .. J. -. r.', done: '-# o. o. -# o. o. o. J. J. .. r. -. -. -. J. o.', from: [12, 3], to: [11, 1], best: 12},
  {n: 4, cells: '|. |. o. L. J. o. |# o. -. o. r. o. J* o. 7. ..', done: 'J. |. o. L. .. |. |# o. -. J* o. r. o. o. 7. o.', from: [1, 0], to: [8, 3], best: 13},
  {n: 4, cells: 'o. |. L. o. |* o. 7. |. .. |. 7* o. L. J. o. |.', done: 'o. |. .. L. 7* |. o. o. |* |. 7. o. L. J. o. |.', from: [1, 0], to: [4, 3], best: 14},
  {n: 4, cells: 'o. .. J. J. o. 7. o. |. o. L* 7. J# o. r. L# -*', done: 'o. J. |. .. 7. r. J. o. o. L* 7. J# o. o. L# -*', from: [2, 0], to: [15, 1], best: 16},
  {n: 4, cells: 'r# o. |. L* J* |* |. |. |. |. r. .. o. o. o. o.', done: 'r# .. |. |* |. o. L* J* |. r. |. |. o. o. o. o.', from: [3, 0], to: [2, 0], best: 18},
];
