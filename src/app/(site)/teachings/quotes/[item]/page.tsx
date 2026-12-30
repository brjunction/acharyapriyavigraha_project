import { itemMetadata } from "@/components/cms/collection";
import { WordPage } from "@/components/words/word-page";

export const revalidate = 300;
export async function generateMetadata({ params }: { params: Promise<{ item: string }> }) { const { item } = await params; return itemMetadata("/teachings/quotes", item); }
export default async function Page({ params }: { params: Promise<{ item: string }> }) { return <WordPage kind="quote" slug={(await params).item} />; }
