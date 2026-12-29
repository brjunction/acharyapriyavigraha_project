import { sql } from "@/lib/db";
import { archiveRef } from "@/lib/archive-url";
import { resolveArchive } from "@/lib/archive";

/* The radio needs to know how long each recording is. Where the archive does not say, it is read from the MP3 itself:
   only its first few kilobytes are fetched. */
const KBPS1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], KBPS2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const RATE = [44100, 48000, 32000];

/** Seconds of sound in an MP3, from its beginning and its size in bytes. */
export function mp3Seconds(b: Uint8Array, size: number, at = 0): number | null {
  for (let i = at; i + 200 < b.length; i++) {
    if (b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) continue;
    const v = (b[i + 1] >> 3) & 3, layer = (b[i + 1] >> 1) & 3, br = b[i + 2] >> 4, sr = (b[i + 2] >> 2) & 3;
    if (v === 1 || layer !== 1 || !br || br === 15 || sr === 3) continue;
    const kbps = (v === 3 ? KBPS1 : KBPS2)[br], rate = RATE[sr] / (v === 3 ? 1 : v === 2 ? 2 : 4), per = v === 3 ? 1152 : 576;
    const len = Math.floor(((per / 8) * kbps * 1000) / rate) + ((b[i + 2] >> 1) & 1);
    const n = i + len; if (n + 1 < b.length && (b[n] !== 0xff || (b[n + 1] & 0xe0) !== 0xe0)) continue; // not a real frame
    // recordings of changing quality say in their first frame how many frames they have
    const mono = b[i + 3] >> 6 === 3, x = i + 4 + (v === 3 ? (mono ? 17 : 32) : mono ? 9 : 17); const tag = String.fromCharCode(...b.slice(x, x + 4));
    if ((tag === "Xing" || tag === "Info") && b[x + 7] & 1) return (((b[x + 8] << 24) | (b[x + 9] << 16) | (b[x + 10] << 8) | b[x + 11]) >>> 0) * (per / rate);
    return ((size - i) * 8) / (kbps * 1000);
  }
  return null;
}
async function head(url: string, from: number, n: number) {
  const r = await fetch(url, { headers: { range: `bytes=${from}-${from + n - 1}` }, signal: AbortSignal.timeout(15000), cache: "no-store" }); if (r.status !== 206) { await r.body?.cancel(); return null; }
  return { b: new Uint8Array(await r.arrayBuffer()), size: Number(/\/(\d+)$/.exec(r.headers.get("content-range") || "")?.[1]) || 0 };
}
export async function measure(url: string) {
  let r = await head(url, 0, 16384); if (!r?.size) return null;
  // step over the tag in front (it may hold a whole picture)
  if (r.b[0] === 0x49 && r.b[1] === 0x44 && r.b[2] === 0x33) { const skip = 10 + ((r.b[6] << 21) | (r.b[7] << 14) | (r.b[8] << 7) | r.b[9]); if (skip > 8000) { const f = await head(url, skip, 16384); if (!f) return null; return mp3Seconds(f.b, r.size - skip); } return mp3Seconds(r.b, r.size, skip); }
  return mp3Seconds(r.b, r.size);
}
/** Fills in the length of recordings that have none yet. */
export async function fillLengths(max = 60) {
  const rows = (await sql`select id, audio_url from audios where duration_sec is null and status = 'published' and audio_url ilike '%.mp3' order by updated_at limit ${max}`) as { id: string; audio_url: string }[];
  let done = 0; const work = [...rows];
  await Promise.all(Array.from({ length: 5 }, async () => { for (let a = work.shift(); a; a = work.shift()) { try {
    const ar = archiveRef(a.audio_url); const s = await measure(ar ? await resolveArchive(ar.item, ar.file) : a.audio_url);
    if (s && s > 1 && s < 86400) { await sql`update audios set duration_sec = ${Math.round(s)} where id = ${a.id} and duration_sec is null`; done++; }
  } catch {} } }));
  return { missing: rows.length, filled: done };
}
