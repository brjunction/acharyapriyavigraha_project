import type { QuoteItem } from "@/lib/content/quotes";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const dayText = (d?: string | null) => { if (!d) return ""; const [y, m, n] = d.split("-").map(Number); return `${n} ${MONTHS[m - 1]} ${y}`; };
export const whereWhen = (q: QuoteItem) => [q.place && !q.source.includes(q.place) ? q.place : "", dayText(q.date)].filter(Boolean).join(", ");

/** Where each kind of his words lives. */
export const WORD_ROUTES: Record<string, string> = { quote: "/teachings/quotes", instruction: "/teachings/instructions", desire: "/teachings/desires", nectar: "/teachings/nectar-drops", verse: "/teachings/verses", story: "/teachings/stories", analogy: "/teachings/analogies", qa: "/teachings/questions-and-answers" };
/** Demo entries, there only to show the design. */
export const isSample = (q: { slug: string }) => q.slug.startsWith("sample-");
