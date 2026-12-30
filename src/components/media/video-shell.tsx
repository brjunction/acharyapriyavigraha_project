import { unstable_cache } from "next/cache";
import { getVideoNav } from "@/lib/video-home";
import { VideoTabsBar } from "./video-tabs";

/** The same bar stands on every Videos page, so it is asked for once in five minutes, not on every visit. */
const nav5 = unstable_cache(getVideoNav, ["video-nav"], { revalidate: 300 });
/** The tab bar on every Videos page. */
export async function VideosShell({ active, children }: { active: string; children: React.ReactNode }) {
  const nav = await nav5().catch(() => ({ sections: [], channels: 0, all: [] }));
  return <div className="min-h-[60vh] bg-white"><VideoTabsBar tabs={nav.sections} active={active} channels={nav.channels} all={nav.all} />{children}</div>;
}
