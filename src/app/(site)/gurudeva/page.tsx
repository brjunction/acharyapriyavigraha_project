import { cmsOverride } from "@/lib/cms/render";
import { sql, hasDb } from "@/lib/db";
import { GurudevaOverview } from "@/components/gurudeva/overview";

export const metadata = { title: "Śrīla Gurudeva", description: "Śrī Śrīmad Gour Govinda Swāmī Gurudeva — his life, his diary to Śrī Gopāl Jiu, memories, glorifications, letters, photographs, places, lineage, disciples and projects." };
export const revalidate = 300;

/** Śrīla Gurudeva: a portrait, a few lines, and every part of his section behind a picture, with how much is in it. */
export default async function Page() {
  const cms = await cmsOverride("/gurudeva"); if (cms) return cms;
  let counts: Record<string, number> = {};
  if (hasDb()) { try {
    const rows = (await sql`select collection k, count(*)::int n from archive_items where status = 'published' group by 1 union all select 'diary_entries', count(*)::int from diary_entries where status = 'published' union all select 'life_events', count(*)::int from life_events where status = 'published'`) as any[];
    counts = Object.fromEntries(rows.map((r) => [r.k, r.n]));
  } catch {} }
  return <GurudevaOverview counts={counts} />;
}
