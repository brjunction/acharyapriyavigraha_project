import { getStage, getTurn } from "@/lib/video-home";

/** The next few videos of a section (sec=), a playlist (list=) or the stage: what "Show others" brings. */
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams; const turn = u.get("turn");
  const r = await (u.get("sec") || u.get("list") ? getTurn({ sec: u.get("sec") || undefined, list: u.get("list") || undefined, turn }) : getStage(turn)).catch(() => null);
  if (!r) return Response.json({ items: [] }, { status: 404 });
  return Response.json(r, { headers: { "cache-control": "public, max-age=300, s-maxage=900, stale-while-revalidate=3600" } });
}
