import type { Metadata } from "next";
import { ChapterView, chapterMeta } from "@/components/books/chapter-view";

export const revalidate = 300;
type P = { params: Promise<{ slug: string; other: string; path: string[] }> };
export const generateStaticParams = () => [];
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug, path } = await params; return { ...(await chapterMeta(slug, path)), robots: { index: false } }; }
/** The same part in two languages, side by side. */
export default async function Beside({ params }: P) { const { slug, other, path } = await params; return <ChapterView slug={slug} path={path} other={other} />; }
