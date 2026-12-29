/** Where one can walk in the house, and the way from one place to another. Measures as in the model: x east, y north. */
import { FLOOR, type RoomId } from "../model";

type R = [number, number, number, number]; type P = [number, number];
const CELL = 0.2, X0 = -20, Y0 = -48, NX = 200, NY = 345;
const OPEN: R[] = [
  [-8.1, -18.7, 8.1, -10], [-0.75, -20.6, 0.75, -18.8], [-3.7, -23.3, 3.7, -20.4], [-2.6, -25.8, 2.6, -23], [-6.4, -47, 6.4, -25.4],
  [-5.35, -10.4, -4.25, -8.2], [-1.05, -10.4, 1.05, -8.2], [4.25, -10.4, 5.35, -8.2], [-8.5, -8.5, 8.5, 8.5],
  ...([[-1, -4.8], [-1, 4.8], [1, -4.8], [1, 4.8]] as P[]).map(([s, y]): R => (s < 0 ? [-10.4, y - 0.55, -8.2, y + 0.55] : [8.2, y - 0.55, 10.4, y + 0.55])),
  [-18.6, -8.1, -10, -1.15], [-18.6, 1.15, -10, 8.05], [10, 1.15, 18.6, 8.1], [10, -8.1, 18.6, -1.15], [-0.9, 8.2, 0.9, 10.4], [-5.1, 10, 5.1, 16.3],
];
const SHUT: R[] = [
  [-4.1, -15.9, -3.1, -13.1], [3.1, -15.9, 4.1, -13.1], [-1.75, -1.75, 1.75, 1.75], [-2, -2, -1.4, -1.4], [1.4, -2, 2, -1.4], [1.4, 1.4, 2, 2], [-2, 1.4, -1.4, 2],
  [-15.9, -6.05, -13.1, -3.2], [-18.4, 2.7, -16.5, 6.5], [-14.1, 3.2, -13.1, 6], [18.3, 2, 19.5, 7.2], [13.0, -5.1, 16, -4.1], [-3.2, 16, 3.2, 18],
  ...Array.from({ length: 6 }, (_, i) => -6 + i * 2.4).flatMap((c): R[] => [[c - 0.45, -6.45, c + 0.45, -5.55], [c - 0.45, 5.55, c + 0.45, 6.45], [-6.45, c - 0.45, -5.55, c + 0.45], [5.55, c - 0.45, 6.45, c + 0.45]]),
];
const inside = (r: R, x: number, y: number) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
export const free = (x: number, y: number) => OPEN.some((r) => inside(r, x, y)) && !SHUT.some((r) => inside(r, x, y));
let GRID: Uint8Array | null = null;
const grid = () => { if (GRID) return GRID; GRID = new Uint8Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) GRID[j * NX + i] = free(X0 + (i + 0.5) * CELL, Y0 + (j + 0.5) * CELL) ? 1 : 0; return GRID; };
/** The height of the floor under a point: the courtyard lies one step down, the steps lead to the forecourt. */
export const floorAt = (x: number, y: number) => (y < -25.4 ? -0.75 : y < -23.6 ? -0.75 * ((-23.6 - y) / 1.8) : Math.abs(x) < 5.8 && Math.abs(y) < 5.8 ? -0.15 : 0);
export const roomAt = (x: number, y: number): RoomId | null => { for (const id in FLOOR) { const [a, b, c, d] = FLOOR[id as RoomId]; if (x >= a - 0.25 && x <= c + 0.25 && y >= b - 0.25 && y <= d + 0.25) return id as RoomId; } return null; };
export function nearest(x: number, y: number): P { if (free(x, y)) return [x, y]; for (let r = 0.15; r < 6; r += 0.15) for (let a = 0; a < 6.28; a += 0.26) { const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (free(px, py)) return [px, py]; } return [0, -18.5]; }
const clear = (a: P, b: P) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.1); for (let i = 1; i < n; i++) if (!free(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false; return true; };

/** The shortest way round walls, pillars and furniture (A*), then pulled straight. */
export function way(from: P, to: P): P[] {
  from = nearest(...from); to = nearest(...to); if (clear(from, to)) return [from, to];
  const G = grid(), id = (p: P) => Math.floor((p[1] - Y0) / CELL) * NX + Math.floor((p[0] - X0) / CELL), s = id(from), e = id(to), ex = e % NX, ey = Math.floor(e / NX);
  const g = new Float32Array(NX * NY).fill(Infinity), prev = new Int32Array(NX * NY).fill(-1), heap: [number, number][] = []; g[s] = 0;
  const push = (f: number, k: number) => { let i = heap.push([f, k]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop()!; if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; const a = 2 * i + 1, b = a + 1; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  push(0, s);
  while (heap.length) { const [, k] = pop(); if (k === e) break; const x = k % NX, y = Math.floor(k / NX); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= NX || ny >= NY) continue; const n = ny * NX + nx; if ((!G[n] && n !== e) || (dx && dy && (!G[y * NX + nx] || !G[ny * NX + x]))) continue; const c = g[k] + (dx && dy ? 1.414 : 1); if (c < g[n]) { g[n] = c; prev[n] = k; push(c + Math.hypot(nx - ex, ny - ey), n); } } }
  if (prev[e] < 0) return [from, to]; const path: P[] = [to]; for (let k = prev[e]; k !== s && k >= 0; k = prev[k]) path.push([X0 + ((k % NX) + 0.5) * CELL, Y0 + (Math.floor(k / NX) + 0.5) * CELL]); path.push(from); path.reverse();
  const out: P[] = [path[0]]; for (let i = 0; i < path.length - 1; ) { let j = path.length - 1; while (j > i + 1 && !clear(path[i], path[j])) j--; out.push(path[j]); i = j; } return out;
}
/** Where one stands on entering a room, and what one looks at: x, y, then the point x, y, z. */
export const STAND: Record<RoomId | "gate", [number, number, number, number, number]> = {
  gate: [1.5, -41, 0, -14, 6.6], portraits: [0, -18.4, 0, -9, 1.9], places: [0, -8.1, 0, 6, 2.1], belongings: [-10.5, -4.7, -19, -4.6, 1.75], writing: [-10.7, 3.6, -19, 5.6, 1.8], listening: [10.6, 4.7, 19, 4.62, 1.8], remembrance: [10.7, -3.4, 18.6, -7.2, 1.85], samadhi: [0, 10.6, 0, 20, 2.3],
};
