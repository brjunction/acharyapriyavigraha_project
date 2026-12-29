import { NextResponse } from "next/server";
import { sql, hasDb } from "@/lib/db";
import { syncStep, apiKey, checkAvailable } from "@/lib/youtube-sync";
import { freshSite } from "@/lib/fresh";
import { feedKinds } from "@/lib/video-home";

export const maxDuration = 300;
/** Every night: each playlist is matched with YouTube (added, removed, renamed and reordered videos), then videos that
    are no longer available are hidden. Called by Vercel Cron. One playlist's trouble never stops the others. */
export async function GET(req: Request) {
  if (process.env.CRON_SECRET && req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  if (!hasDb()) return NextResponse.json({ ok: false });
  const key = await apiKey(); const out: any[] = [];
  // Unfinished fetches first, then the longest unfetched; each is carried a step further until time runs out (the next run carries on).
  const t0 = Date.now(); const list = (await sql`select id from video_sources where not hidden order by (sync_state is null), last_synced_at asc nulls first`) as any[];
  for (const { id } of list) {
    try {
      for (let step = 0; step < 6 && Date.now() - t0 < 220000; step++) { const s = (await sql`select * from video_sources where id = ${id}`)[0] as any; if (!s) break; const r = await syncStep(s, key, Math.min(40000, 250000 - (Date.now() - t0))); if (r.state !== "working") { out.push({ name: s.name, kind: s.kind, ...r }); break; } }
    } catch (e: any) { out.push({ name: id, state: "error", error: e?.message || "Fetching failed." }); }
    if (Date.now() - t0 >= 220000) break;
  }
  let gone = { hidden: 0, back: 0 }; let goneError: string | null = null;
  try { gone = await checkAvailable(key); } catch (e: any) { goneError = e?.message || "The check for removed videos failed."; }
  try { await feedKinds(); } catch {}
  // what the Studio shows under “Channels & playlists”
  const lists = out.filter((r) => r.kind !== "channel"); const run = { at: new Date().toISOString(), playlists: lists.filter((r) => r.state === "done").length, failed: lists.filter((r) => r.state === "error").map((r) => r.name), added: out.reduce((a, r) => a + (r.added || 0), 0), ...gone, error: goneError };
  try { await sql`insert into settings (key, value) values ('youtube_last_run', ${JSON.stringify(run)}::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now()`; } catch {}
  freshSite(); return NextResponse.json({ ...run, results: out });
}
