import { WEBFOLIO } from "@/lib/webfolio-on";
import type { MetadataRoute } from "next";
import { sql, hasDb } from "@/lib/db";
import { SITE } from "@/lib/cms/render";
import { ROUTES } from "@/components/cms/collection";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base: MetadataRoute.Sitemap = ["", "/gurudeva", "/teachings", "/resources", "/about", "/translations", "/thank-list", "/about/mission", "/about/support", "/about/suggest-correction", "/about/subscribe", "/about/privacy"].map((p) => ({ url: SITE + p, changeFrequency: "weekly", priority: p ? 0.7 : 1 }));
  if (!hasDb()) return base;
  try {
    const pages = await sql`select path, updated_at from pages where status='published' and coalesce((seo->>'noindex')::boolean,false) = false`;
    const rows = await sql`select d.slug as db, r.slug, r.updated_at from db_rows r join dbs d on d.id = r.db_id where r.status='published' and d.public and r.slug is not null limit 40000`;
    const audios = await sql`select slug, code, updated_at from audios where status = 'published' and coalesce(code,'') not like 'DEMO%' and coalesce(code,'') not like 'TEST%' limit 30000`;
    const { topics } = await import("@/lib/content/topics"); const tps = await topics().catch(() => []);
    const kindRoute = Object.fromEntries(Object.entries(ROUTES).filter(([, r]) => r.table === "excerpts").map(([route, r]) => [r.kind, route]));
    const ex = await sql`select kind, slug, updated_at from excerpts where status = 'published' and slug not like 'sample-%' limit 40000`;
    const vids = await sql`select slug, updated_at from videos where status = 'published' limit 30000`.catch(() => [] as any[]);
    const diary = await sql`select slug, updated_at from diary_entries where status = 'published' limit 10000`.catch(() => [] as any[]);
    const more = [...["verses", "years", "places", "people", "a-z"].map((k) => ({ url: `${SITE}/tattva/index/${k}`, changeFrequency: "weekly" as const, priority: 0.7 })),
      ...["/gurudeva/timeline", "/gurudeva/on-this-day", "/gurudeva/smriti-bhavan", "/gurudeva/diaries", "/teachings/videos", "/teachings/audio", "/teachings/radio", "/teachings/transcriptions", ...(WEBFOLIO ? ["/webfolio"] : [])].map((p) => ({ url: SITE + p, changeFrequency: "weekly" as const, priority: 0.8 })),
      ...(vids as any[]).map((v) => ({ url: `${SITE}/teachings/videos/${v.slug}`, lastModified: v.updated_at as string, priority: 0.5 })),
      ...(diary as any[]).map((d) => ({ url: `${SITE}/gurudeva/diaries/${d.slug}`, lastModified: d.updated_at as string, priority: 0.5 }))];
    const extra = [{ url: `${SITE}/tattva`, changeFrequency: "weekly" as const, priority: 0.9 }, ...tps.map((t) => ({ url: `${SITE}/tattva/${t.slug}`, changeFrequency: "weekly" as const, priority: t.parent ? 0.7 : 0.85 })), { url: `${SITE}/teachings/audio/chart`, priority: 0.5 }, ...audios.map((a) => ({ url: a.code ? `${SITE}/audios/${a.code}` : `${SITE}/teachings/audio/${a.slug}`, lastModified: a.updated_at as string, priority: 0.6 })), ...ex.filter((e) => kindRoute[e.kind as string]).map((e) => ({ url: `${SITE}${kindRoute[e.kind as string]}/${e.slug}`, lastModified: e.updated_at as string, priority: 0.5 }))];
    return [...base, ...extra, ...more, ...pages.map((p) => ({ url: SITE + p.path, lastModified: p.updated_at as string, priority: 0.6 })), ...rows.map((r) => ({ url: `${SITE}/d/${r.db}/${r.slug}`, lastModified: r.updated_at as string, priority: 0.5 }))];
  } catch { return base; }
}
