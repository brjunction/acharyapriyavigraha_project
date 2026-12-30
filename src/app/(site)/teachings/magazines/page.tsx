import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { listMagazines, type Mag } from "@/lib/content/articles-public";
import { WritingsHeader } from "@/components/articles/header";
import { MagCover } from "@/components/articles/mag-cover";
import { Subscribe } from "@/components/articles/subscribe";
import { firstPage } from "@/lib/content/issue-pages";
import { OpenIssue } from "@/components/books/open-link";

export const revalidate = 3600;
export const metadata = { title: "Magazines", description: "Śrī Kṛṣṇa Kathāmṛta Bindu and other magazines — every issue to read as it was printed." };

const span = (m: Mag) => (m.first && m.last ? (m.first === m.last ? String(m.first) : `${m.first}–${m.last}`) : null);
const day = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");

/** Magazines: each with its newest issue in front and the ones before it beside, all opening straight in the reader. */
export default async function Page() {
  const mags = await listMagazines();
  return (
    <>
      <WritingsHeader at="/teachings/magazines" title="Magazines" intro="Choose an issue and it opens like a magazine, page by page, as it was printed." stats={[`${mags.length} ${mags.length === 1 ? "magazine" : "magazines"}`, `${mags.reduce((n, m) => n + m.n_issues, 0)} issues`]} />
      <div className="mx-auto max-w-[1240px] px-4 pb-24 pt-8 sm:px-6">
        {!mags.length && <p className="py-20 text-center text-[13.5px] text-ink-3">Magazines will appear here soon.</p>}
        <div className="grid gap-16">{mags.map((m, k) => { const [top, ...rest] = m.latest; const all = `/teachings/magazines/${m.slug}`; const to = (s: string) => `${all}/${s}`; return (
          <section key={m.id} aria-label={m.title}>
            <div className="grid items-center gap-x-14 gap-y-8 rounded-2xl bg-[#faf6ef] px-6 py-8 sm:px-10 md:grid-cols-[240px_minmax(0,1fr)] lg:px-14 lg:py-12">
              {top ? <OpenIssue href={to(top.slug)} soon={k === 0} first={firstPage(top.pdf_url, top.pages)} className="group mx-auto block w-[190px] md:w-full"><MagCover src={m.cover || top.cover} label={top.label} eager={k === 0} sizes="240px" className="transition duration-300 group-hover:-translate-y-1" /></OpenIssue> : <MagCover src={m.cover} label={m.title} className="mx-auto w-[190px] md:w-full" />}
              <div className="min-w-0 max-md:text-center">
                <h2 className="text-[24px] font-semibold leading-[1.18] tracking-[-0.015em] text-ink sm:text-[28px]"><Link href={all} className="hover:underline hover:underline-offset-4">{m.title}</Link></h2>
                <p className="mt-1.5 text-[13px] text-ink-3">{[m.publisher, m.n_issues ? `${m.n_issues} ${m.n_issues === 1 ? "issue" : "issues"}` : null, span(m)].filter(Boolean).join(" · ")}</p>
                {m.description && <p className="mt-4 line-clamp-3 max-w-[620px] text-[14.5px] leading-[1.7] text-ink-2 max-md:mx-auto">{m.description}</p>}
                {top && <p className="mt-5 text-[14px] leading-snug text-ink"><span className="text-ink-3">Newest: </span>{top.label}{top.date && <span className="text-ink-3"> · {day(top.date)}</span>}</p>}
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 max-md:justify-center">
                  {top && <OpenIssue href={to(top.slug)} first={firstPage(top.pdf_url, top.pages)} cover={m.cover || top.cover} className="inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-[14px] font-medium text-white transition hover:bg-saffron-deep"><BookOpen size={16} />Open the newest issue</OpenIssue>}
                  <span className="-mt-2"><Subscribe compact url={m.subscribe_url} email={m.subscribe_email} title={m.title} /></span>
                </div>
              </div>
            </div>
            {rest.length > 0 && <>
              <div className="mt-10 flex items-baseline justify-between border-b border-line pb-2.5"><h3 className="text-[15px] font-semibold text-ink">Issues before it</h3><Link href={all} className="group flex items-center gap-1 text-[13px] text-ink-2 hover:text-ink">All {m.n_issues} issues<ArrowRight size={13} className="transition group-hover:translate-x-0.5" /></Link></div>
              <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-10">{rest.slice(0, 5).map((i) => <OpenIssue key={i.slug} href={to(i.slug)} first={firstPage(i.pdf_url, i.pages)} className="group block"><MagCover src={i.cover} label={i.label} className="transition duration-300 group-hover:-translate-y-1" /><span className="mt-3 block text-[13.5px] font-medium leading-snug text-ink underline-offset-2 group-hover:underline">{i.label}</span>{i.date && <span className="mt-0.5 block text-[12px] text-ink-3">{day(i.date)}</span>}</OpenIssue>)}</div></>}
          </section>); })}</div>
      </div>
    </>
  );
}
