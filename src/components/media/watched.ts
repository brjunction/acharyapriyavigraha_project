/* What a visitor watched and how far, kept only on their own device. */
import type { VCard } from "@/lib/video-home";
export type Watched = VCard & { at: number; q?: string };
const KEY = "tj-watched";
export function readWatched(): Watched[] { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(x) ? x.filter((v) => v?.slug && v?.yt) : []; } catch { return []; } }
export function saveWatched(v: Watched) {
  // seen to the end: nothing to carry on with
  const rest = readWatched().filter((x) => x.slug !== v.slug); const done = v.seconds > 0 && v.at > v.seconds * 0.95;
  try { localStorage.setItem(KEY, JSON.stringify(done ? rest : [v, ...rest].slice(0, 20))); } catch {}
}
export function clearWatched() { try { localStorage.removeItem(KEY); } catch {} }
