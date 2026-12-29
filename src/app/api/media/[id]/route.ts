import { sql } from "@/lib/db";

/* A stored picture. ?w=… gives it in one of a few widths, as a light WebP: a cover shown 200 px wide does not have to
   travel at full size (see pic() in src/lib/pic.ts). */
const WIDTHS = [160, 320, 480, 640, 960];
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  const r = await sql`select data, mime from media where id = ${id}`;
  if (!r[0]) return new Response("Not found", { status: 404 });
  let d: Uint8Array = r[0].data as Buffer; let mime = r[0].mime as string;
  const w = Number(new URL(req.url).searchParams.get("w"));
  if (WIDTHS.includes(w) && /^image\/(png|jpeg|webp|avif)$/.test(mime)) {
    // if the picture cannot be read, the original is sent as it is
    try { const sharp = (await import("sharp")).default; const small = await sharp(d).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(); if (small.length < d.length) { d = small; mime = "image/webp"; } } catch {}
  }
  return new Response(new Uint8Array(d), { headers: { "content-type": mime, "cache-control": "public, max-age=31536000, immutable", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'" } });
}
