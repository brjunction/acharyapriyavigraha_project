/** Where one can walk in the house, and the way from one place to another. Measures as in the model: x east, y north. */
import type { RoomId } from "../model";
import { PLACE } from "./hang";

type R = [number, number, number, number]; type P = [number, number];
const CELL = 0.25, X0 = -36, Y0 = -98, NX = 288, NY = 552; const OPEN = PLACE.open as R[], SHUT = PLACE.shut as R[];
/** The floor of each room of the 3D house: x0, y0, x1, y1. */
export const HOUSE: Record<RoomId, R> = { portraits: [-11, -44.5, 11, -18.5], places: [-18, -18, 18, 18], belongings: [-34.5, -17.5, -18.5, -0.25], writing: [-34.5, 0.25, -18.5, 17.5], listening: [18.5, 0.25, 34.5, 17.5], remembrance: [18.5, -17.5, 34.5, -0.25], samadhi: [-10, 18.5, 10, 38.5] };
const inside = (r: R, x: number, y: number) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
export const free = (x: number, y: number) => OPEN.some((r) => inside(r, x, y)) && !SHUT.some((r) => inside(r, x, y));
let GRID: Uint8Array | null = null;
const grid = () => { if (GRID) return GRID; GRID = new Uint8Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) GRID[j * NX + i] = free(X0 + (i + 0.5) * CELL, Y0 + (j + 0.5) * CELL) ? 1 : 0; return GRID; };
/** The height of the floor under a point: the courtyard lies one step down, the steps lead to the forecourt. */
export const floorAt = (x: number, y: number) => (y < -52.1 ? -0.75 : y < -50.1 ? -0.75 * ((-50.1 - y) / 2) : Math.abs(x) < 12.9 && Math.abs(y) < 12.9 ? -0.15 : 0);
export const roomAt = (x: number, y: number): RoomId | null => { for (const id in HOUSE) { const [a, b, c, d] = HOUSE[id as RoomId]; if (x >= a - 0.25 && x <= c + 0.25 && y >= b - 0.25 && y <= d + 0.25) return id as RoomId; } return null; };
export function nearest(x: number, y: number): P { if (free(x, y)) return [x, y]; for (let r = 0.15; r < 6; r += 0.15) for (let a = 0; a < 6.28; a += 0.26) { const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (free(px, py)) return [px, py]; } return [0, -42]; }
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
  gate: [5.6, -80, -0.4, -45, 6.4], portraits: [0, -43, 0, -19, 3], places: [-7.1, -13.6, 2.4, 6, 2.5], belongings: [-20.2, -9, -34.5, -9, 1.6], writing: [-20.2, 8.6, -34.5, 9.4, 2], listening: [20.4, 9, 34.5, 8.9, 2.1], remembrance: [20.2, -9, 34.5, -8.9, 2.1], samadhi: [0, 22.4, 0, 38, 3.3],
};
