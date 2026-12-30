import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { MagCover } from "@/components/articles/mag-cover";
import { firstPage } from "@/lib/content/issue-pages";
import { OpenIssue } from "@/components/books/open-link";
import { getMagazine, listMagazines } from "@/lib/content/articles-public";
import { Subscribe } from "@/components/articles/subscribe";
import { IssueGrid } from "@/components/articles/issue-grid";
import { WritingsHeader } from "@/components/articles/header";

export const revalidate = 3600;
export const generateStaticParams = async () => (await listMagazines()).map((m) => ({ mag: m.slug }));
export async function generateMetadata({ params }: { params: Promise<{ mag: string }> }) { const r = await getMagazine((await params).mag); return r ? { title: r.magazine.title, description: r.magazine.description || `All issues of ${r.magazine.title}.` } : {}; }

/** One magazine: every issue, by year. */
export default async function Page({ params }: { params: Promise<{ mag: string }> }) {
  const r = await getMagazine((await params).mag); if (!r) notFound();
  const { magazine: m, issues } = r; const top = issues[0]; const to = `/teachings/magazines/${m.slug}/`;
  const inside = ((Array.isArray(top?.toc) ? top.toc : []) as { page: number; title: string }[]).filter((t) => !/^(cover|contents|highlights|publisher information)$/i.test(t.title)).slice(0, 8);
  return (
    <>
      <WritingsHeader at="/teachings/magazines" title={m.title} intro={m.description || m.publisher || "All issues"} stats={[`${issues.length} issues`, (() => { const n = issues.reduce((k: number, i: any) => k + Number(i.n || 0), 0); return n ? `${n} articles` : ""; })()].filter(Boolean)} crumbs={[["/teachings/magazines", "Magazines"]]} />
      <div className="mx-auto max-w-[1240px] px-4 pb-20 sm:px-6">
        {top?.pdf_url && <section aria-label="The newest issue" className="mt-7 grid items-center gap-x-14 gap-y-8 rounded-2xl bg-[#faf6ef] px-6 py-8 sm:px-10 md:grid-cols-[210px_minmax(0,1fr)] lg:grid-cols-[230px_minmax(0,1fr)_minmax(0,380px)] lg:px-14 lg:py-11">
          <OpenIssue href={to + top.slug} soon first={firstPage(top.pdf_url, top.pages)} className="group mx-auto block w-[180px] md:w-full"><MagCover src={top.cover} label={top.title || top.number} eager sizes="230px" className="transition duration-300 group-hover:-translate-y-1" /></OpenIssue>
          <div className="min-w-0 max-md:text-center"><p className="text-[12.5px] font-medium text-saffron">The newest issue</p>
            <h2 className="mt-2 text-[24px] font-semibold leading-[1.18] tracking-[-0.015em] text-ink [text-wrap:balance]">{top.title || top.number}</h2>
            <p className="mt-2 text-[13px] text-ink-3">{[top.title ? top.number : null, top.date ? new Date(top.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null].filter(Boolean).join(" · ")}</p>
            <OpenIssue href={to + top.slug} cover={top.cover} className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-[14px] font-medium text-white transition hover:bg-saffron-deep"><BookOpen size={16} />Open the issue</OpenIssue></div>
          {inside.length > 1 && <div className="hidden min-w-0 border-l border-[#e7dccb] pl-9 lg:block"><p className="text-[12.5px] font-medium text-ink-3">In this issue</p>
            <ol className="mt-2">{inside.map((t) => <li key={t.page + t.title}><OpenIssue href={`${to}${top.slug}?p=${t.page}`} cover={top.cover} className="group flex items-baseline gap-3 py-[7px] text-[13.5px] leading-snug text-ink-2 hover:text-ink"><span className="min-w-0 flex-1 truncate underline-offset-2 group-hover:underline">{t.title}</span><span className="text-[12px] tabular-nums text-ink-3">{t.page}</span></OpenIssue></li>)}</ol></div>}
        </section>}
        {(m.subscribe_url || m.subscribe_email) && <div className="mt-6"><Subscribe url={m.subscribe_url} email={m.subscribe_email} title={m.title} /></div>}
        {!issues.length ? <p className="py-20 text-center text-[13.5px] text-ink-3">Issues will appear here soon.</p> : <IssueGrid mag={m.slug} issues={issues.map((i: any) => ({ ...i, first: firstPage(i.pdf_url, i.pages) }))} />}
      </div>
    </>
  );
}
