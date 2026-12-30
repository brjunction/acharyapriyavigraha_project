import { WordsPage, wordsMetadata, type SP } from "@/components/words/words-page";

export const revalidate = 300;
export const generateMetadata = ({ searchParams }: { searchParams: Promise<SP> }) => wordsMetadata("instruction", searchParams);
export default function Page({ searchParams }: { searchParams: Promise<SP> }) { return <WordsPage kind="instruction" searchParams={searchParams} />; }
