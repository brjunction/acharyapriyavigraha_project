import { cmsOverride } from "@/lib/cms/render";
import { GalleryPage } from "@/components/archive/gallery";
import { listItems } from "@/lib/archive/server";
import { COLLECTIONS } from "@/lib/archive/config";

export const metadata = { title: "Gallery", description: COLLECTIONS.gallery.intro };
export const revalidate = 300;

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const cms = await cmsOverride("/gurudeva/gallery"); if (cms) return cms;
  const [{ view }, items] = await Promise.all([searchParams, listItems("gallery")]);
  const albums = items.filter((i) => i.images?.length).map((i) => ({ slug: i.slug, title: i.title, year: i.year, place: i.place, country: i.country, cover: i.cover, images: i.images }));
  return <div className="bg-white"><GalleryPage albums={albums} all={view === "all"} /></div>;
}
