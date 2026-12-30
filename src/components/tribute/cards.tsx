import Link from "next/link";
import { ArrowUpRight, ArrowRight, BookOpen, FileText, Headphones, Play, Feather } from "lucide-react";
import { isPerson, letters, type Entry } from "@/lib/content/tribute-shared";

export const Go = ({ e, className, children }: { e: Pick<Entry, "href" | "out">; className: string; children: React.ReactNode }) => e.out ? <a href={e.href} target="_blank" rel="noreferrer" className={className}>{children}</a> : <Link href={e.href} prefetch={false} className={className}>{children}</Link>;
const Arrow = ({ out }: { out?: boolean }) => out ? <ArrowUpRight size={16} className="shrink-0 text-ink-3 transition group-hover:text-saffron" /> : <ArrowRight size={16} className="shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-saffron" />;
const SIGN = { poem: Feather, article: FileText, book: BookOpen, audio: Headphones } as const;

/** Something written: the writer first, then what it is. */
export function Written({ e, dated }: { e: Entry; dated?: boolean }) {
  const I = SIGN[e.kind as keyof typeof SIGN] || (e.kind === "account" && !isPerson(e.by) ? BookOpen : undefined); const plain = e.kind === "offering" && e.by && e.title === `Offering by ${e.by}`;
  const sub = [plain ? "Offering" : e.by && !e.title.includes(e.by) ? e.by : null, e.role, e.when && e.when !== String(e.year) ? e.when : dated ? e.year : null, e.place, e.lang].filter(Boolean).join(" · ");
  return (
    <Go e={e} className="group flex items-center gap-3.5 border-b border-line py-3.5">
      {e.face ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={e.face} alt="" loading="lazy" className="size-10 shrink-0 rounded-full object-cover" />
        : <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f7ecd9] text-[12.5px] font-medium text-[#853500]">{I ? <I size={16} /> : letters(e.by || e.title)}</span>}
      <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium leading-snug text-ink group-hover:text-saffron">{plain ? e.by : e.title}</span>
        {e.text && <span className="mt-0.5 line-clamp-2 text-[13.5px] leading-relaxed text-ink-2">{e.text}</span>}{sub && <span className="mt-0.5 block text-[12.5px] text-ink-3">{sub}</span>}</span>
      <Arrow out={e.out} />
    </Go>
  );
}

export function FilmCard({ e }: { e: Entry }) {
  return (
    <Go e={e} className="group flex min-w-0 items-center gap-3.5 sm:block">
      <span className="relative block aspect-video w-[138px] shrink-0 overflow-hidden rounded-xl bg-[#efe6d8] sm:w-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {e.img && <img src={e.img} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />}
        <span className="absolute bottom-1.5 left-1.5 flex size-7 sm:bottom-2.5 sm:left-2.5 sm:size-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition group-hover:bg-[#853500]"><Play size={15} fill="currentColor" className="ml-0.5" /></span>
      </span>
      <span className="min-w-0 flex-1"><span className="line-clamp-3 text-[14px] sm:mt-2.5 sm:line-clamp-2 font-medium leading-snug text-ink group-hover:text-saffron">{e.title}</span>
      <span className="mt-1 block truncate text-[12.5px] text-ink-3">{[e.by, e.year, e.lang, e.by ? null : e.src].filter(Boolean).join(" · ")}</span></span>
    </Go>
  );
}

/** A memory: his devotee's words first. */
export function Quote({ e }: { e: Entry }) {
  return (
    <Go e={e} className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 transition hover:border-[#dcc79c] hover:shadow-[0_18px_36px_-28px_rgba(60,25,5,.5)] sm:p-6">
      <span className="jt line-clamp-6 flex-1 text-[15.5px] leading-[1.65] text-ink">“{e.text}”</span>
      <span className="mt-5 flex items-center gap-3"><span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f7ecd9] text-[12px] font-medium text-[#853500]">{letters(e.by || e.title)}</span>
        <span className="min-w-0 flex-1 text-[12.5px] leading-tight"><span className="block truncate font-medium text-ink">{e.by || e.title}</span><span className="mt-0.5 block truncate text-ink-3">{[e.role, e.place].filter(Boolean).join(" · ")}</span></span>{e.img && <Play size={14} className="text-ink-3 group-hover:text-saffron" />}</span>
    </Go>
  );
}
export const isFilm = (e: Entry) => e.kind === "film" || (e.kind === "own" && !!e.img);
