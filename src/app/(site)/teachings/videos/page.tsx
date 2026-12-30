/* Its own page, so that a visitor downloads the videos section only, without the other pages of the teachings. */
import { preconnect } from "react-dom";
import { cmsMetadata, hasCms } from "@/lib/cms/render";
import { MediaBar } from "@/components/media/header";
import { getVideoHome } from "@/lib/video-home";
import { VideoHomeView } from "@/components/media/video-home";
import { VideosShell } from "@/components/media/video-shell";
export const revalidate = 300;

const AT = ["teachings", "videos"];
export function generateMetadata() { return cmsMetadata(AT); }

export default async function Page() {
  if (await hasCms(AT)) { const { CmsPage } = await import("@/lib/cms/render"); return <CmsPage segments={AT} />; }
  preconnect("https://i.ytimg.com");
  const home = await getVideoHome();
  return <><MediaBar at="/teachings/videos" /><VideosShell active="home"><VideoHomeView {...home} /></VideosShell></>;
}
