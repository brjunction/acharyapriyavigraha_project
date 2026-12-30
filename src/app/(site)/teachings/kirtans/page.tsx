/* Its own page, so that a visitor downloads the songs only, without the other pages of the teachings. */
import { cmsMetadata, hasCms } from "@/lib/cms/render";
import { getLectures } from "@/lib/cms/library";
import type { MediaItem } from "@/components/media/library";
import { MediaBar } from "@/components/media/header";
import { SongsPage } from "@/components/songs/songs-page";
import { getKind, turnNow } from "@/lib/video-home";
export const revalidate = 300;

const AT = ["teachings", "kirtans"];
export function generateMetadata() { return cmsMetadata(AT); }

export default async function Page() {
  if (await hasCms(AT)) { const { CmsPage } = await import("@/lib/cms/render"); return <CmsPage segments={AT} />; }
  const turn = turnNow(); const [songs, films] = await Promise.all([getLectures(true), getKind("kirtan", turn, 5)]);
  return <div className="bg-white"><MediaBar at="/teachings/kirtans" /><SongsPage items={(songs ?? []) as MediaItem[]} turn={turn} films={films} /></div>;
}
