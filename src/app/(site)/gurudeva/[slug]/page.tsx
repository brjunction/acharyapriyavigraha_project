import Link from "next/link";
import { SectionPage } from "@/components/sections";
import { MENUS } from "@/lib/nav";
import { CmsPage, cmsMetadata, hasCms } from "@/lib/cms/render";
import { CollectionPage } from "@/components/cms/collection";
import { ArchiveIndex, ArchiveItem } from "@/components/archive/views";
import { ARCHIVE_SLUGS, PROJECT_PAGES } from "@/lib/archive/routes";
import { getItem, listItems } from "@/lib/archive/server";
import { permanentRedirect } from "next/navigation";
import { COLLECTIONS } from "@/lib/archive/config";
import { SmritiBhavan } from "@/components/smriti/house";
import { CentrePage } from "@/components/gurudeva/centre-page";
import { ProjectsPage } from "@/components/gurudeva/projects-page";
import { Disciples } from "@/components/gurudeva/disciples";
import { WhoIsGurudeva } from "@/components/gurudeva/who-is";
import { Room } from "@/components/tribute/rooms";
import { ROOMS } from "@/lib/content/tribute-shared";
export const revalidate = 300;

export function generateStaticParams() {
  return MENUS.flatMap((m) => m.groups.flatMap((g) => g.links)).map((l) => l.href).filter((h) => h.startsWith("/gurudeva/") && h.split("/").length === 3 && !["timeline", "letters", "gallery", "diaries", "audio", "quotes"].includes(h.split("/")[2])).map((h) => ({ slug: h.split("/")[2] }));
}
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const m = await cmsMetadata(["gurudeva", slug]); if (m.title) return m; if (slug === "who-is-srila-gurudeva") return { title: "Who is Śrīla Gurudeva?", description: "The life of Śrī Śrīmad Gour Govinda Swāmī Gurudeva, a dear disciple of Śrīla Prabhupāda, and the books about him." }; const room = ROOMS.find((r) => r.href === `/gurudeva/${slug}`); if (room) return { title: `${room.title} of Śrīla Gurudeva`, description: room.text }; const c = COLLECTIONS[ARCHIVE_SLUGS[slug]]; if (c) return { title: c.label, description: c.intro }; if (slug === "smriti-bhavan") return { title: "Smṛti Bhavan", description: "The house of remembrance of Śrīla Gurudeva: portraits, his belongings, diary and letters, recordings, memories, his places and his samādhi." }; const t = await getItem("centres", slug); if (t) return { title: t.title, description: t.summary || undefined }; if (PROJECT_PAGES[slug]) return { title: PROJECT_PAGES[slug][1], description: PROJECT_PAGES[slug][2] }; return m; }

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ section?: string; q?: string }> }) {
  const { slug } = await params; const sp = await searchParams;
  if (slug === "iskcon-jagannath-singpur") permanentRedirect("/gurudeva/iskcon-jagatsinghpur"); // its first name in the menu
  if (await hasCms(["gurudeva", slug])) return <CmsPage segments={["gurudeva", slug]} />;
  if (slug === "who-is-srila-gurudeva") return <WhoIsGurudeva />;
  if (slug === "smriti-bhavan") return <SmritiBhavan />;
  const room = ROOMS.find((r) => r.href === `/gurudeva/${slug}`); if (room) return <Room room={room.key} />;
  if (slug === "disciples") { const xs = await listItems("disciples"); return <Disciples people={xs.map((x) => ({ slug: x.slug, name: x.title, line: x.summary || "", country: x.country || "", cover: x.cover, departed: x.section === "departed", left: x.status_label || "", pos: x.position, sannyasi: /\b(swami|swāmī|maharaja|mahārāja)\b/i.test(x.title) }))} />; }
  if (slug === "places-of-remembrance") { const [all, ps] = await Promise.all([listItems("centres"), listItems("places")]); const cs = all.filter((x) => !ps.some((y) => y.slug === x.slug)); const cov = (x: (typeof cs)[number]) => x.cover || x.images?.[0]?.url;
    return <ArchiveIndex coll="places" section={sp.section} q={sp.q} after={!sp.section && !sp.q && <section className="mt-16"><h2 className="text-[20px] text-ink">His temples and āśramas</h2><ul className="mt-5 grid gap-x-10 sm:grid-cols-2">{cs.map((x) => <li key={x.id} className="border-t border-line"><Link href={`/gurudeva/${x.slug}`} className="group flex h-full items-start gap-4 py-4">{cov(x) && /* eslint-disable-next-line @next/next/no-img-element */ <img src={cov(x)!} alt="" loading="lazy" className="h-16 w-24 shrink-0 rounded-lg object-cover" />}<span><span className="block text-[15.5px] font-medium text-ink group-hover:text-saffron">{x.title}</span><span className="mt-0.5 line-clamp-2 block text-[13.5px] leading-relaxed text-ink-2">{x.summary || "Its story and photographs are being gathered."}</span></span></Link></li>)}</ul></section>} />; }
  if (slug === "projects" && !sp.section && !sp.q) return <ProjectsPage />;
  if (ARCHIVE_SLUGS[slug]) return <ArchiveIndex coll={ARCHIVE_SLUGS[slug]} section={sp.section} q={sp.q} />;
  if (await getItem("centres", slug)) return <CentrePage slug={slug} />;
  if (PROJECT_PAGES[slug]) {
    const [sec, title, intro] = PROJECT_PAGES[slug]; const xs = await listItems("projects", { section: sec });
    if (xs.length === 1) return <ArchiveItem coll="projects" slug={xs[0].slug} crumbs={[{ href: "/gurudeva", label: "Śrīla Gurudeva" }, { href: COLLECTIONS.projects.base, label: "Projects" }, { label: title }]} />;
    return <ArchiveIndex coll="projects" section={sec} q={sp.q} title={title} intro={intro} crumbs={[{ href: "/gurudeva", label: "Śrīla Gurudeva" }, { href: COLLECTIONS.projects.base, label: "Projects" }, { label: title }]} />;
  }
  const col = await CollectionPage({ route: `/gurudeva/${slug}`, crumbs: [{ href: "/gurudeva", label: "Śrīla Gurudeva" }, { label: "" }] }); if (col) return col;
  return <SectionPage href={`/gurudeva/${slug}`} />;
}
