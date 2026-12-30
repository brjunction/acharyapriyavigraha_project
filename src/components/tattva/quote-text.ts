import type { QuoteItem } from "@/lib/content/quotes";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const dayText = (d?: string | null) => { if (!d) return ""; const [y, m, n] = d.split("-").map(Number); return `${n} ${MONTHS[m - 1]} ${y}`; };
export const whereWhen = (q: QuoteItem) => [q.place && !q.source.includes(q.place) ? q.place : "", dayText(q.date)].filter(Boolean).join(", ");
