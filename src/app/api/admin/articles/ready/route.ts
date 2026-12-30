import { guard, json, fail } from "@/lib/api";
import { readyArticles } from "@/lib/content/articles-public";

/** One of the articles that came with the website, to be changed in the Studio. It is saved under the same address. */
export async function GET(req: Request) {
  const g = await guard("viewer"); if ("res" in g) return g.res;
  const a = (await readyArticles()).find((x) => x.slug === new URL(req.url).searchParams.get("slug")); if (!a) return fail("Not found", 404);
  const { slug, title, subtitle, author, series, series_part, section, summary, cover, topics, body, source, source_url, origin, made } = a;
  return json({ slug, title, subtitle, author, series, series_part, section, summary, cover, topics: topics || [], body, source, source_url, origin, made: { from: made }, status: "published", date: "" });
}
