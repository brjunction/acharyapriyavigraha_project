"use client";
import { useEffect, useState } from "react";
import { Input, api } from "../ui";
/** A line that suggests names already in use while one types. */
export function Combo({ kind, value, onChange, placeholder }: { kind: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [opts, setOpts] = useState<string[]>([]);
  useEffect(() => { api<{ name: string }[]>(`/api/admin/vocab?kind=${kind}`).then((r) => setOpts(r.map((x) => x.name))).catch(() => {}); }, [kind]);
  return <><Input list={`v-${kind}`} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} /><datalist id={`v-${kind}`}>{opts.map((o) => <option key={o} value={o} />)}</datalist></>;
}
/** Sends an MP3 in small parts, so that a weak connection does not matter. */
export async function uploadSound(f: File, step: (percent: number) => void): Promise<string> {
  const mime = f.type || (/\.mp3$/i.test(f.name) ? "audio/mpeg" : ""); if (!/^audio\/(mpeg|mp3|mp4|x-m4a|aac)$/.test(mime)) throw new Error("Please choose an MP3 file.");
  if (f.size > 45_000_000) throw new Error("This MP3 is over 45 MB. Put it on Archive.org (free, no limit) and paste its link here.");
  const P = 3_000_000; const total = Math.max(1, Math.ceil(f.size / P)); let sid = "", url = "";
  for (let i = 0; i < total; i++) {
    const fd = () => { const d = new FormData(); d.append("file", f.slice(i * P, (i + 1) * P)); d.append("name", f.name); d.append("mime", mime); d.append("size", String(f.size)); d.append("index", String(i)); d.append("total", String(total)); if (sid) d.append("sid", sid); return d; };
    const r = await api<{ sid: string; url: string }>("/api/admin/files", "POST", fd());
    sid = r.sid; url = r.url; step(Math.round(((i + 1) / total) * 100));
  }
  return url;
}
/** The length of a sound file or link in seconds, 0 if it cannot be read. */
export const soundLength = (src: string) => new Promise<number>((done) => { const a = new Audio(); a.preload = "metadata"; const t = setTimeout(() => done(0), 12000); a.onloadedmetadata = () => { clearTimeout(t); done(isFinite(a.duration) ? Math.round(a.duration) : 0); }; a.onerror = () => { clearTimeout(t); done(0); }; a.src = src; });
