/* Home page: the subjects as an A to Z index, like the back of a book. */
import Link from "next/link";
import { ArrowRight, FileText, Quote, Network, Search, type LucideIcon } from "lucide-react";
import { Padma } from "@/components/motifs";

const W = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
const SERIF = { fontFamily: "var(--font-reading-serif)" };
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2621d]";

const Kicker = ({ children }: { children: React.ReactNode }) => (
  <p className={`flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.22em] sm:text-[11px] text-[#853500]`}><Padma className="size-4" layers={2} />{children}</p>
);
const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className={`mt-3 text-balance text-[24px] font-semibold leading-[1.15] tracking-[-0.025em] sm:mt-4 sm:text-[30px] lg:text-[36px] text-[#1a1a1a]`}>{children}</h2>
);

/* ------------------------------------------------------------------ Tattva: the index at the back of a book */
type Subject = { name: string; slug: string; parent: string | null };
const sortName = (n: string) => n.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/^the /i, "").toUpperCase();

export function SubjectIndex({ topics }: { topics: Subject[] }) {
  // The whole list while it fits on the page; later only the main subjects, with the rest behind “Topics A–Z”.
  const shown = topics.length > 90 ? topics.filter((t) => !t.parent) : topics;
  const letters = new Map<string, Subject[]>();
  [...shown].sort((a, b) => sortName(a.name).localeCompare(sortName(b.name))).forEach((t) => { const l = sortName(t.name)[0] || "#"; letters.set(l, [...(letters.get(l) || []), t]); });
  const ways: [string, LucideIcon, string][] = [["/tattva", Network, "Topics A–Z"], ["/teachings/quotes", Quote, "Quotes"], ["/teachings/instructions", FileText, "Instructions & desires"], ["/search", Search, "Search everything"]];
  return (
    <section className="relative isolate bg-[#fffaf2] py-16 sm:py-24">
      <div className={`${W} grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-20`}>
        <div data-from="left" className="reveal lg:sticky lg:top-28 lg:self-start">
          <Kicker>Tattva</Kicker>
          <H2>Follow one subject through everything he said</H2>
          <p className="mt-4 text-[14px] leading-relaxed text-[#525252] sm:text-[15px]">Open a topic — Guru-tattva, the Holy Name, separation — and find his quotes, lectures, videos and articles on it together, each with its exact source.</p>
          <ul className="mt-7 grid grid-cols-2 gap-x-6 border-t border-[#ead9bd] lg:grid-cols-1">
            {ways.map(([h, I, t]) => <li key={h} className="border-b border-[#ead9bd]"><Link href={h} className={`group flex h-full min-h-12 items-center gap-3 py-2.5 text-[13.5px] font-medium leading-snug text-[#1a1a1a] transition hover:text-[#853500] sm:text-[14.5px] ${FOCUS}`}><I size={16} className="shrink-0 text-[#853500]" />{t}<ArrowRight size={15} className="ml-auto shrink-0 text-[#c2621d] transition group-hover:translate-x-1" /></Link></li>)}
          </ul>
        </div>
        <nav aria-label="Topics" data-from="right" className="reveal columns-2 gap-x-5 [column-rule:1px_solid_#f0e3cc] sm:columns-3 sm:gap-x-8">
          {shown.length ? [...letters].map(([l, list]) => (
            <div key={l} className="mb-2.5 grid break-inside-avoid grid-cols-[20px_minmax(0,1fr)] sm:mb-4 sm:grid-cols-[30px_minmax(0,1fr)]">
              <p aria-hidden className="text-[19px] leading-[1.45] text-[#c2621d] sm:text-[24px] sm:leading-[1.25]" style={SERIF}>{l}</p>
              <ul>{list.map((t) => <li key={t.slug}><Link href={`/tattva/${t.slug}`} className={`block py-[5px] text-[13px] leading-snug text-[#3f2a1c] decoration-[#c2621d]/50 underline-offset-4 transition hover:text-[#853500] hover:underline sm:text-[14.5px] ${FOCUS}`}>{t.name}</Link></li>)}</ul>
            </div>)) : <p className="text-[13.5px] text-[#6b5a4c]">The subjects are being prepared.</p>}
        </nav>
      </div>
    </section>
  );
}
