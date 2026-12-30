import { sql } from "@/lib/db";
import { guard, json, fail } from "@/lib/api";

/** The newest first, 60 at a time. ?page=2&q=lotus (searches the description and the file name) → { rows, total } */
export async function GET(req: Request) {
  const g = await guard("contributor"); if ("res" in g) return g.res;
  const u = new URL(req.url).searchParams; const q = (u.get("q") || "").trim().toLowerCase().replace(/[%_\\]/g, " "); const page = Math.max(1, Number(u.get("page")) || 1); const like = `%${q}%`;
  const rows = await sql`select id, filename, mime, size, alt, created_at, count(*) over()::int as total from media where filename <> 'issue-page.webp' and (${q} = '' or lower(filename) like ${like} or lower(alt) like ${like}) order by created_at desc, id limit 60 offset ${(page - 1) * 60}`;
  return json({ rows: rows.map(({ total, ...r }) => r), total: rows[0]?.total || 0 });
}
export async function POST(req: Request) {
  const g = await guard("contributor"); if ("res" in g) return g.res;
  const f = (await req.formData()).get("file") as File | null;
  if (!f) return fail("No file received.");
  if (!/^(image\/(png|jpe?g|webp|gif|svg\+xml|avif)|application\/pdf|audio\/(mpeg|mp4|ogg|wav))$/.test(f.type)) return fail("Please upload a picture (PNG, JPG, WebP, GIF, SVG), a PDF or an audio file.");
  if (f.size > 4_000_000) return fail("That file is over 4 MB. Please make it smaller, or paste a link to it instead.");
  const hex = Buffer.from(await f.arrayBuffer()).toString("hex");
  const r = await sql`insert into media (filename, mime, size, data, created_by) values (${f.name.slice(0, 120)}, ${f.type}, ${f.size}, decode(${hex}, 'hex'), ${g.user.id}) returning id`;
  return json({ id: r[0].id, url: `/api/media/${r[0].id}` });
}
