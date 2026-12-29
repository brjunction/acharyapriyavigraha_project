import { sql } from "@/lib/db";
import { guard, json, fail } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { diaryCover } from "@/lib/content/diary-public";

/** The photograph on the cover of the Devotional Diary page. Without one, the drawn cover is shown. */
export async function GET() { const g = await guard("viewer"); if ("res" in g) return g.res; return json((await diaryCover()) || { image: null, caption: null }); }
export async function PUT(req: Request) {
  const g = await guard("editor"); if ("res" in g) return g.res; const b = await req.json();
  const image = String(b.image || "").trim(), caption = String(b.caption || "").trim().slice(0, 200);
  if (image && !/^(\/(?!\/)|https:\/\/)/.test(image)) return fail("Choose a picture, or paste a link that begins with https://");
  const v = JSON.stringify({ image: image || null, caption: caption || null });
  await sql`insert into settings (key, value) values ('diary_cover', ${v}::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now()`;
  revalidatePath("/gurudeva/diaries"); return json({ ok: true });
}
