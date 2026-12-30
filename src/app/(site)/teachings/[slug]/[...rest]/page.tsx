import type { Metadata } from "next";
import { ROUTES, itemMetadata } from "@/components/cms/collection";
import { WordPage } from "@/components/words/word-page";
import { NestedPage, cmsMetadata } from "@/lib/cms/render";
import { VideoPage, ShelfPage, SectionPage, ChannelsPage, SearchVideosPage, AdvancedVideosPage } from "@/components/media/video-page";
import { VideosShell } from "@/components/media/video-shell";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string; rest: string[] }> }): Promise<Metadata> {
  const { slug, rest } = await params; const route = `/teachings/${slug}`; if (rest.length !== 1 || ROUTES[route]?.table !== "excerpts") return {};
  const cms = await cmsMetadata(["teachings", slug, ...rest]); return Object.keys(cms).length ? cms : itemMetadata(route, rest[0]);
}
export default async function Page({ params, searchParams }: { params: Promise<{ slug: string; rest: string[] }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { slug, rest } = await params; const route = `/teachings/${slug}`;
  if (slug === "videos") {
    const sp = await searchParams;
    if (rest.length === 2 && rest[0] === "list") return <ShelfPage id={rest[1]} />;
    if (rest.length === 2 && rest[0] === "s") return <SectionPage slug={rest[1]} />;
    if (rest.length === 1 && rest[0] === "channels") return <ChannelsPage />;
    if (rest.length === 1 && rest[0] === "search") return <SearchVideosPage q={sp.q} />;
    if (rest.length === 1 && rest[0] === "advanced") return <AdvancedVideosPage f={{ q: sp.q, sec: sp.sec, kind: sp.kind, lang: sp.lang, year: sp.year, place: sp.place, src: sp.src, len: sp.len, sort: sp.sort, page: sp.page }} />;
    if (rest.length === 1) return <VideosShell active={sp.sec || ""}><VideoPage slug={rest[0]} list={sp.list} sec={sp.sec} /></VideosShell>;
  }
  return <NestedPage segments={["teachings", slug, ...rest]} fallback={rest.length === 1 && ROUTES[route]?.table === "excerpts" ? async () => <WordPage kind={ROUTES[route].kind} slug={rest[0]} /> : undefined} />;
}
