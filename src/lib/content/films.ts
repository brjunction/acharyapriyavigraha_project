import { sql, hasDb } from "@/lib/db";

/** Films about Śrīla Gurudeva, found in the Videos section by their titles, so a new video there appears here by itself. */
export type Film = { slug: string; title: string; youtube_id: string; channel: string | null; year: number | null };
export type FilmKind = "memories" | "pastimes" | "glorifications";
const HIM = "(g[ao]u?ra?[ -]*go[vb]ind|guru ?de[vb])";
const KIND: Record<FilmKind, [string, string]> = {
  memories: ["(remember|remembr|rememb|memor|recollect)", "(remembering hg|service to|of srila prabhupada)"],
  pastimes: ["(pastime|leela|merciful glance|last wish|complained|unshakable|colleague)", "(prabhupada|mahaprabhu|dandabhanga)"],
  glorifications: ["(glorif|glories|offering|tribute|vyasa? ?-?puja|appearance|sannyasa? anniv)", "(pastime|remember|memor)"],
};
export async function filmsAbout(kind: FilmKind, limit = 9): Promise<{ films: Film[]; total: number }> {
  if (!hasDb()) return { films: [], total: 0 };
  const [yes, no] = KIND[kind];
  try {
    const rows = (await sql`select slug, title, youtube_id, channel, coalesce(year, extract(year from date)::int) as year, count(*) over ()::int as total from (
        select distinct on (youtube_id) * from videos where status = 'published' and youtube_id is not null and title ~* ${HIM} and title ~* ${yes} and title !~* ${no} order by youtube_id
      ) v order by (title ~ '[^[:ascii:]]{6,}') asc, (title ~* 'glorif|remember|memor|pastime') desc, (title ~ '#[0-9]') asc, date desc nulls last, title limit ${limit}`) as any[];
    return { films: rows.map(({ total, ...f }) => f), total: rows[0]?.total || 0 };
  } catch { return { films: [], total: 0 }; }
}
