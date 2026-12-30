"use client";
import { api } from "./ui";

/* Pictures from a phone are often 5 to 12 MB. Before sending, they are made web-sized here in the browser (at most 2400 px, WebP),
   so uploading is quick, never refused for its size, and the website stays fast. GIF and SVG are sent as they are. */
const LIMIT = 3_900_000;
async function shrink(f: File): Promise<File> {
  if (/gif|svg/.test(f.type)) return f;
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(f, { imageOrientation: "from-image" }); }
  catch { if (/hei[cf]/i.test(f.type + f.name)) throw new Error("iPhone HEIC pictures cannot be read by this browser. Please save it as JPG first, or upload it from the iPhone itself."); return f; }
  const big = Math.max(bmp.width, bmp.height); if (f.size < 900_000 && big <= 2400) { bmp.close(); return f; }
  for (const [side, q] of [[2400, 0.86], [2000, 0.8], [1600, 0.76]] as const) {
    const k = Math.min(1, side / big); const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(bmp, 0, 0, c.width, c.height);
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", q)) ; if (!b) break;
    if (b.size < LIMIT) { bmp.close(); if (b.size >= f.size && f.size < LIMIT) return f; const ext = b.type === "image/webp" ? "webp" : "png"; return new File([b], f.name.replace(/\.[^.]+$/, "") + "." + ext, { type: b.type }); }
  }
  bmp.close(); return f;
}
export async function uploadPicture(file: File): Promise<{ id: string; url: string }> {
  const f = await shrink(file); const fd = new FormData(); fd.append("file", f);
  return api<{ id: string; url: string }>("/api/admin/media", "POST", fd);
}
/** Several at once, three at a time. Tells how many are done; returns those that worked and the reasons for those that did not. */
export async function uploadPictures(files: File[], step?: (done: number, all: number) => void) {
  const ok: { id: string; url: string; name: string }[] = []; const bad: string[] = []; let i = 0, done = 0; const order = new Map(files.map((f, n) => [f.name + n, n]));
  const run = async () => { while (i < files.length) { const n = i++; const f = files[n]; try { ok.push({ ...(await uploadPicture(f)), name: f.name + n }); } catch (e: any) { bad.push(`${f.name}: ${e.message}`); } step?.(++done, files.length); } };
  await Promise.all([run(), run(), run()]); ok.sort((a, b) => order.get(a.name)! - order.get(b.name)!);
  return { ok, bad };
}
