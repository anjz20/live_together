/** Where everything sits on the 15 × 15 board, in cells. The numbers match the server's rules. */
export interface Spot {
  x: number;
  y: number;
}
export type LudoColor = 'rose' | 'violet';

const run = (x: number, y: number, dx: number, dy: number, count: number): Spot[] =>
  Array.from({ length: count }, (_, i) => ({ x: x + dx * i, y: y + dy * i }));

/** 52 squares, clockwise, starting where rose steps out. */
export const TRACK: Spot[] = [
  ...run(1, 6, 1, 0, 5), ...run(6, 5, 0, -1, 6), { x: 7, y: 0 },
  ...run(8, 0, 0, 1, 6), ...run(9, 6, 1, 0, 6), { x: 14, y: 7 },
  ...run(14, 8, -1, 0, 6), ...run(8, 9, 0, 1, 6), { x: 7, y: 14 },
  ...run(6, 14, 0, -1, 6), ...run(5, 8, -1, 0, 6), { x: 0, y: 7 }, { x: 0, y: 6 },
];
export const SAFE_CELLS = [0, 8, 13, 21, 26, 34, 39, 47];
export const START = { rose: 0, violet: 26 };
export const HOME_LANE: Record<LudoColor, Spot[]> = { rose: run(1, 7, 1, 0, 5), violet: run(13, 7, -1, 0, 5) };
/** Top-left corner of each yard. */
export const YARD: Record<LudoColor, Spot> = { rose: { x: 0, y: 0 }, violet: { x: 9, y: 9 } };
export const HOME = 57;

const NEST = [{ x: 1.35, y: 1.35 }, { x: 3.65, y: 1.35 }, { x: 1.35, y: 3.65 }, { x: 3.65, y: 3.65 }];
const FINISH: Record<LudoColor, Spot[]> = {
  rose: [{ x: 6.02, y: 6.45 }, { x: 6.02, y: 7.05 }, { x: 6.02, y: 7.65 }, { x: 6.45, y: 7.05 }],
  violet: [{ x: 7.98, y: 6.45 }, { x: 7.98, y: 7.05 }, { x: 7.98, y: 7.65 }, { x: 7.55, y: 7.05 }],
};

export function spotFor(color: LudoColor, token: number, position: number): Spot {
  if (position === 0) return { x: YARD[color].x + NEST[token].x, y: YARD[color].y + NEST[token].y };
  if (position >= HOME) return FINISH[color][token];
  if (position > 51) return HOME_LANE[color][position - 52];
  return TRACK[(START[color] + position - 1) % 52];
}

/** Every square a token touches on its way, so it walks instead of teleporting. */
export function walk(color: LudoColor, token: number, from: number, to: number): Spot[] {
  if (to <= from) return [spotFor(color, token, to)];
  return Array.from({ length: to - from }, (_, i) => spotFor(color, token, from + i + 1));
}
