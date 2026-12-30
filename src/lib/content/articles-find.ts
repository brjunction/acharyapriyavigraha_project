/* Finding articles: filters, counts and search for the Articles page. The work is done on the server and a page of
   results at a time is sent, so the page stays quick however many articles there are. */
import { sql, hasDb } from "@/lib/db";
import { fold } from "./text";
import { docText } from "@/components/cms/doc-text";
import { allArticles, readyArticles, type ACard } from "./articles-public";
import { ORIGINS } from "./article-origin";

export const PER = 24;
export type Find = { q: string; from: string; made: string; source: string; subject: string; series: string; author: string; topic: string; sort: string };
export const KEYS = ["q", "from", "made", "source", "subject", "series", "author", "topic", "sort"] as const;
export const toFind = (g: (k: string) => string | null | undefined): Find => ({ ...(Object.fromEntries(KEYS.map((k) => [k, (g(k) || "").slice(0, 200)])) as Find), subject: (g("subject") || g("section") || "").slice(0, 200) }); // ?section= is the older address
export type Hit = ACard & { inText?: boolean };
export type Count = { v: string; l: string; n: number };
export type Found = { rows: Hit[]; total: number; all: number; from: Record<string, number>; made: Record<string, number>; subjects: Count[]; series: (Count & { by: string | null; cover: string | null })[]; authors: Count[]; sources: (Count & { kind: string })[]; fresh: string[] };

const text = (d: any) => fold(docText(d, 1e6));
const tally = (list: ACard[], f: (a: ACard) => [string, string][]) => { const m = new Map<string, Count>(); for (const a of list) for (const [v, l] of f(a)) { const c = m.get(v); if (c) c.n++; else m.set(v, { v, l, n: 1 }); } return [...m.values()]; };
const abc = (a: Count, b: Count) => a.l.localeCompare(b.l);

export async function findArticles(f: Find, offset = 0, per = PER): Promise<Found> {
  const all = await allArticles(); const words = fold(f.q).split(" ").filter(Boolean).slice(0, 8);
  // where the words were found: 3 in the title, 2 in the facts and summary, 1 only in the text
  let rank: Map<string, number> | null = null;
  if (words.length) {
    rank = new Map(); const hit = (s: string) => words.every((w) => s.includes(w));
    for (const a of all) { if (hit(fold(a.title))) rank.set(a.slug, 3); else if (hit(fold([a.title, a.subtitle, a.summary, a.author, a.compiler, a.series, a.section, a.topics?.join(" "), a.mag, a.issue, a.from.map((s) => `${s.title} ${s.note || ""}`).join(" ")].filter(Boolean).join(" ")))) rank.set(a.slug, 2); }
    for (const a of await readyArticles()) if (!rank.has(a.slug) && hit(text(a.body))) rank.set(a.slug, 1);
    if (hasDb()) try { const like = words.map((w) => `%${w.replace(/[\\%_]/g, "\\$&")}%`); for (const r of (await sql`select slug from articles where status = 'published' and search like all(${like})`) as { slug: string }[]) if (!rank.has(r.slug)) rank.set(r.slug, 1); } catch {}
  }
  const tests: Record<string, (a: ACard) => boolean> = {
    q: (a) => !rank || rank.has(a.slug), from: (a) => !f.from || a.origin === f.from, made: (a) => !f.made || a.made === f.made, source: (a) => !f.source || a.from.some((s) => `${s.kind}:${s.key}` === f.source),
    subject: (a) => !f.subject || a.section === f.subject, series: (a) => !f.series || a.series === f.series, author: (a) => !f.author || a.author === f.author, topic: (a) => !f.topic || !!a.topics?.includes(f.topic),
  };
  // a filter's own numbers leave that filter out, so its other choices stay in sight
  const but = (...k: string[]) => all.filter((a) => Object.entries(tests).every(([n, t]) => k.includes(n) || t(a)));
  const list = but(); const by = <K extends keyof ACard>(k: K) => (a: ACard) => (a[k] ? [[String(a[k]), String(a[k])]] : []) as [string, string][];
  const num = (l: Count[]) => Object.fromEntries(l.map((c) => [c.v, c.n]));
  const day = (a: ACard) => a.date || ""; // articles without a date stay at the end
  if (f.series) list.sort((a, b) => (a.series_part ?? 999) - (b.series_part ?? 999));
  else if (f.sort === "written") list.sort((a, b) => day(b).localeCompare(day(a)));
  else if (f.sort === "old") list.sort((a, b) => (day(a) || "9").localeCompare(day(b) || "9"));
  else if (f.sort === "az") list.sort((a, b) => a.title.localeCompare(b.title));
  else if (rank) list.sort((a, b) => rank.get(b.slug)! - rank.get(a.slug)!);
  const month = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  return {
    rows: list.slice(offset, offset + per).map((a) => (rank?.get(a.slug) === 1 ? { ...a, inText: true } : a)), total: list.length, all: all.length,
    from: { ...Object.fromEntries(ORIGINS.map(([k]) => [k, 0])), ...num(tally(but("from", "author"), by("origin"))) }, made: num(tally(but("made", "source"), by("made"))),
    subjects: tally(but("subject"), by("section")).sort(abc),
    series: tally(but("series"), by("series")).sort(abc).map((c) => { const first = all.filter((a) => a.series === c.v).sort((a, b) => (a.series_part ?? 999) - (b.series_part ?? 999)); return { ...c, by: first[0]?.author || null, cover: first.find((a) => a.cover)?.cover || null }; }),
    authors: tally(but("author"), by("author")).sort((a, b) => b.n - a.n || abc(a, b)).slice(0, 200),
    sources: tally(but("source"), (a) => [...new Map(a.from.map((s) => [`${s.kind}:${s.key}`, s.title] as [string, string]))]).map((c) => ({ ...c, kind: c.v.split(":")[0] })).sort((a, b) => b.n - a.n || abc(a, b)).slice(0, 200),
    fresh: all.filter((a) => a.added && a.added >= month).slice(0, 6).map((a) => a.slug),
  };
}
/** Articles made from one lecture or book, for that lecture's or book's own page. */
export async function madeFrom(kind: "lecture" | "book", slug: string) { return (await allArticles()).filter((a) => a.from.some((s) => s.kind === kind && s.key === slug)).slice(0, 12); }
