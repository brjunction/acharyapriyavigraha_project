"use client";
/* Bringing in playlists from the Studio. The website does the work by itself in the background; this only asks how far it is
   and shows it. The page can be closed at any time: the work goes on, and the panel is there again when the Studio is opened. */
import { useEffect, useSyncExternalStore } from "react";
import { Check, Loader2, X, AlertTriangle, RotateCw } from "lucide-react";
import { api } from "../ui";

type Job = { id: string; name: string; state: "waiting" | "working" | "done" | "error"; phase?: string | null; found: number; total?: number | null; added: number; gone?: number; twice?: number; error?: string | null; stalled?: boolean };
const URL = "/api/admin/videos/sources";
let jobs: Job[] = []; let looking = false; const subs = new Set<() => void>(); const after = new Set<() => void>(); const nudged = new Map<string, number>();
const put = (next: Job[]) => { jobs = next; subs.forEach((f) => f()); };
const busy = (j: Job) => j.state === "waiting" || j.state === "working";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const follow = (list: { id: string; name?: string | null }[]) => put([...jobs.filter((j) => !list.some((s) => s.id === j.id)), ...list.map((s) => jobs.find((j) => j.id === s.id && busy(j)) || { id: s.id, name: s.name || "Playlist", state: "waiting" as const, found: 0, added: 0 })]);
/** Fetch these playlists now. The answer comes at once; the work runs in the background. */
export async function fetchSources(list: { id: string; name?: string | null }[], onDone?: () => void) {
  if (!list.length) return; if (onDone) after.add(onDone); follow(list);
  try { await api(URL, "POST", { run: list.map((s) => s.id) }); look(); }
  catch (e: any) { put(jobs.map((j) => (list.some((s) => s.id === j.id) ? { ...j, state: "error", error: e.message } : j))); }
}
/** Show the progress of playlists that the website has already begun to fetch. */
export function watchSources(list: { id: string; name?: string | null }[], onDone?: () => void) { if (!list.length) return; if (onDone) after.add(onDone); follow(list); look(); }

async function look() {
  if (looking) return; looking = true; let misses = 0;
  while (jobs.some(busy)) {
    try {
      const r = await api<{ jobs: Job[] }>(`${URL}?progress=${jobs.filter(busy).map((j) => j.id).join(",")}`); misses = 0;
      const seen = new Map(r.jobs.map((j) => [j.id, j])); let finished = false;
      const next = jobs.map((j) => { if (!busy(j)) return j; const n = seen.get(j.id); if (!n) return { ...j, state: "error" as const, error: "This playlist was removed." }; if (!busy(n)) finished = true; return n; });
      for (const n of r.jobs) if (busy(n) && !next.some((j) => j.id === n.id)) next.push(n);
      put(next); if (finished) after.forEach((f) => f());
      // one that has stood still for a minute is started again from where it stopped
      const still = r.jobs.filter((j) => busy(j) && j.stalled && Date.now() - (nudged.get(j.id) || 0) > 60000).map((j) => j.id);
      if (still.length) { still.forEach((id) => nudged.set(id, Date.now())); await api(URL, "POST", { run: still }); }
    } catch (e: any) { // no connection for a moment: the work goes on without this page, so just ask again
      if (++misses > 20) { put(jobs.map((j) => (busy(j) ? { ...j, state: "error", error: "The progress cannot be shown right now. The work goes on by itself; open this page again in a minute." } : j))); break; }
    }
    if (jobs.some(busy)) await wait(misses ? 4000 : 1500);
  }
  looking = false; after.clear();
}

const useJobs = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => jobs, () => jobs);
const n = (x: number) => x.toLocaleString("en-GB"); const vids = (x: number) => `${n(x)} ${x === 1 ? "video" : "videos"}`;
/** What YouTube counts but does not give out, in words. */
export const leftOut = (o: { gone?: number; twice?: number }) => [o.gone ? `${n(o.gone)} private or deleted on YouTube` : "", o.twice ? `${n(o.twice)} listed twice` : ""].filter(Boolean).join(", ");
function line(j: Job) {
  if (j.state === "waiting") return "Waiting for its turn";
  if (j.state === "done") { const l = leftOut(j); return `All ${vids(j.found)} are here · ${j.added ? `${n(j.added)} new` : "nothing new"}${l ? ` · ${l}` : ""}`; }
  if (j.phase === "list") return j.total ? `Reading the playlist: ${n(Math.min(j.found, j.total))} of ${vids(j.total)}` : "Reading the playlist";
  return `Saving the new videos${j.added ? `: ${n(j.added)} saved` : ""}`;
}

const RANK = { error: 0, working: 1, waiting: 2, done: 3 };
/** The progress panel in the corner; put it once on a page that fetches. */
export function FetchPanel({ onDone }: { onDone?: () => void }) {
  const js = useJobs();
  // fetches begun earlier (or by someone else) are shown too
  useEffect(() => { let on = true; api<{ jobs: Job[] }>(`${URL}?progress=`).then((r) => { if (on && r.jobs.length) watchSources(r.jobs, onDone); }).catch(() => {}); return () => { on = false; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!js.length) return null;
  const on = js.some(busy); const bad = js.filter((j) => j.state === "error").length;
  return (
    <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-[80] w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_20px_50px_-20px_rgba(0,0,0,.35)]">
      <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3">
        <div><p className="text-[13px] font-semibold">{on ? `Bringing in videos${js.length > 1 ? `, ${js.filter((j) => !busy(j)).length} of ${js.length} playlists ready` : " from YouTube"}` : bad ? `Finished, ${bad} with a problem` : "Finished"}</p>
          {on && <p className="mt-0.5 text-[12px] leading-snug text-zinc-500">You can go on working or close this page. It carries on by itself.</p>}</div>
        {!on && <button onClick={() => put([])} className="text-zinc-400 hover:text-zinc-900" aria-label="Close"><X className="size-4" /></button>}
      </div>
      <ul className="max-h-[min(50vh,300px)] divide-y divide-zinc-100 overflow-y-auto">
        {[...js].sort((a, b) => RANK[a.state] - RANK[b.state]).map((j) => (
          <li key={j.id} className="flex items-start gap-2.5 px-4 py-2.5">
            <span className="mt-0.5">{j.state === "done" ? <Check className="size-4 text-emerald-600" /> : j.state === "error" ? <AlertTriangle className="size-4 text-red-600" /> : j.state === "working" ? <Loader2 className="size-4 animate-spin text-zinc-500" /> : <span className="block size-4 rounded-full border-2 border-zinc-200" />}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-medium">{j.name}</span>
              <span className={`block text-[11.5px] leading-snug ${j.state === "error" ? "text-red-600" : "text-zinc-500"}`}>{j.state === "error" ? j.error : line(j)}</span>
              {j.state === "working" && <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-zinc-100"><span className="block h-full rounded-full bg-[#853500] transition-[width] duration-700" style={{ width: `${j.phase === "list" ? (j.total ? Math.min(85, (j.found / j.total) * 85) : 8) : 92}%` }} /></span>}
              {j.state === "error" && <button onClick={() => fetchSources([j])} className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-medium text-zinc-700 hover:text-zinc-950"><RotateCw className="size-3" />Try again</button>}
            </span>
          </li>))}
      </ul>
    </div>
  );
}
