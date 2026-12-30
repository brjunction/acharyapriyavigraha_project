import { NextResponse } from "next/server";
import { findArticles, toFind } from "@/lib/content/articles-find";

/** The Articles page asks here for each search or filter: ?q=&from=&made=&source=&subject=&series=&author=&topic=&sort=&offset= */
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams; const offset = Math.min(10000, Math.max(0, Math.floor(Number(u.get("offset")) || 0)));
  return NextResponse.json(await findArticles(toFind((k) => u.get(k)), offset), { headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=600" } });
}
