/* Its own page, so that a visitor downloads the songs only, without the other pages of the teachings. */
import { cmsMetadata, hasCms } from "@/lib/cms/render";
import { getLectures } from "@/lib/cms/library";
import { MediaLibrary, type MediaItem } from "@/components/media/library";
import { MediaHeader } from "@/components/media/header";
export const revalidate = 300;

const AT = ["teachings", "kirtans"];
export function generateMetadata() { return cmsMetadata(AT); }

export default async function Page() {
  if (await hasCms(AT)) { const { CmsPage } = await import("@/lib/cms/render"); return <CmsPage segments={AT} />; }
  const songs = ((await getLectures(true)) ?? []) as MediaItem[];
  return <><MediaHeader at="/teachings/kirtans" title="Kīrtanas & bhajanas" intro="Songs he sang and led. Find them by song, author, place or year." stats={[`${songs.length.toLocaleString()} recordings`]} /><MediaLibrary items={songs} mode="kirtan" /></>;
}
