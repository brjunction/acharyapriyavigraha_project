import { NextResponse } from "next/server";
import { topics } from "@/lib/content/topics";
import { findQuotes } from "@/lib/content/quotes";
import { fold } from "@/lib/content/text";

/** Subjects and quotations for the search field of Tattva: ?q=words */
export async function GET(req: Request) {
  const q = fold(new URL(req.url).searchParams.get("q") || "").slice(0, 80);
  if (q.length < 2) return NextResponse.json({ topics: [], quotes: [], total: 0 });
  const w = q.split(/\s+/);
  const [all, qs] = await Promise.all([topics(), findQuotes({ q, sort: "short", per: 4 })]);
  const hits = all.filter((t) => { const s = fold(`${t.name} ${t.aliases.join(" ")}`); return w.every((x) => s.includes(x)); }).slice(0, 6).map((t) => ({ name: t.name, slug: t.slug, parent: t.parent, n: t.deep }));
  return NextResponse.json({ topics: hits, quotes: qs.rows.map(({ slug, text, source }) => ({ slug, text, source })), total: qs.total }, { headers: { "cache-control": "public, max-age=60" } });
}
