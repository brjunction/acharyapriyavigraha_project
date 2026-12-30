import { SectionPage } from "@/components/sections";
import { MENUS } from "@/lib/nav";
import { CmsPage, cmsMetadata, hasCms } from "@/lib/cms/render";
import { CalendarPage } from "@/components/calendar/page";
import { DownloadsPage } from "@/components/app/downloads";
import { RESOURCES } from "@/lib/resources";
import { ResourceView } from "@/components/resources/view";
import { NEWS_PAGES, News, isNews } from "@/components/resources/news";
export const revalidate = 300;

export function generateStaticParams() {
  return MENUS.flatMap((m) => m.groups.flatMap((g) => g.links)).map((l) => l.href.split("#")[0]).filter((h) => h.startsWith("/resources/") && h.split("/").length === 3).map((h) => ({ slug: h.split("/")[2] }));
}
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const r = RESOURCES[slug]; if (r) return { title: r.title, description: r.intro }; if (isNews(slug)) return { title: NEWS_PAGES[slug].title, description: NEWS_PAGES[slug].intro }; if (slug === "vaishnava-calendar") return { title: "Gurudeva calendar", description: "Ekādaśīs, festivals and the holy days of the ācāryas, with the moon and the time to break each fast, for Bhubaneswar. To print, or for your phone." }; return cmsMetadata(["resources", slug]); }

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (await hasCms(["resources", slug])) return <CmsPage segments={["resources", slug]} />;
  if (slug === "downloads") return <DownloadsPage />;
  if (slug === "vaishnava-calendar") return <CalendarPage />;
  if (RESOURCES[slug]) return <ResourceView p={RESOURCES[slug]} />;
  if (isNews(slug)) return <News slug={slug} />;
  return <SectionPage href={`/resources/${slug}`} />;
}
