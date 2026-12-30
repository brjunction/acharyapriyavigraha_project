import { NestedPage } from "@/lib/cms/render";
import { Render } from "@/components/cms/doc";
import { AlbumPage } from "@/components/archive/gallery";
import { getItem, listItems } from "@/lib/archive/server";
import type { Item } from "@/lib/archive/config";
export const dynamic = "force-dynamic";
type P = { params: Promise<{ rest: string[] }> };
const light = (i: Item) => ({ slug: i.slug, title: i.title, summary: i.summary, year: i.year, place: i.place, country: i.country, cover: i.cover, images: i.images || [] });

export async function generateMetadata({ params }: P) { const { rest } = await params; const i = rest.length === 1 ? await getItem("gallery", rest[0]) : null; return i ? { title: `${i.title} · Gallery` } : {}; }
export default async function Page({ params }: P) {
  const { rest } = await params;
  const [item, all] = rest.length === 1 ? await Promise.all([getItem("gallery", rest[0]), listItems("gallery")]) : [null, []];
  if (!item) return <NestedPage segments={["gurudeva", "gallery", ...rest]} />;
  // Of the other albums only what their small cover needs is sent to the page.
  const albums = all.filter((i) => i.images?.length).map((i) => ({ ...light(i), images: i.images.map((x) => ({ url: x.url })) }));
  return <div className="bg-white"><AlbumPage album={light(item)} albums={albums}>{item.body?.length > 0 && <div className="reading mt-8"><Render doc={item.body} /></div>}</AlbumPage></div>;
}
