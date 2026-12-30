import { SectionPage } from "@/components/sections";
import { MENUS } from "@/lib/nav";
import { CmsPage, cmsMetadata, hasCms } from "@/lib/cms/render";
import { SMALL_PAGES, SmallPage } from "@/components/about/small-pages";

export function generateStaticParams() {
  const inMenu = MENUS.flatMap((m) => m.groups.flatMap((g) => g.links)).map((l) => l.href).filter((h) => h.startsWith("/about/") && h.split("/").length === 3 && !["founder", "contact"].includes(h.split("/")[2])).map((h) => h.split("/")[2]);
  return [...new Set([...Object.keys(SMALL_PAGES), ...inMenu])].map((slug) => ({ slug }));
}
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = SMALL_PAGES[slug];
  if (p && !(await hasCms(["about", slug]))) return { title: p.title, description: p.intro };
  return cmsMetadata(["about", slug]);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (await hasCms(["about", slug])) return <CmsPage segments={["about", slug]} />;
  if (SMALL_PAGES[slug]) return <SmallPage slug={slug} />;
  return <SectionPage href={`/about/${slug}`} />;
}
