import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Cover } from "@/components/cms/book-view";
import { CARITA as B } from "@/lib/content/ananda-articles";

/** A book that is not printed yet: what it is, who wrote it, what its known chapters tell, and where they can be read. */
export function AnnouncedBook() {
  const facts = [["Author", B.author, "/gurudeva/disciples/kalakantha-das"], ["Translator", B.translator, "/gurudeva/disciples/jagannath-misra-das"], ["Language", B.language, ""]];
  return (
    <div className="bg-white">
      <div className="mx-auto grid max-w-[1080px] items-start gap-10 px-4 pb-24 pt-12 sm:px-6 md:grid-cols-[240px_minmax(0,1fr)]">
        <div className="mx-auto w-[170px] md:sticky md:top-24 md:w-full"><Cover book={{ title: B.title, cover_url: null }} /></div>
        <div className="min-w-0">
          <h1 className="text-[28px] leading-[1.15] text-ink sm:text-[34px]">{B.title}</h1>
          <p className="mt-2 text-[15px] text-ink-2">{B.subtitle}</p>
          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-y border-line py-3.5 text-[12.5px]">{facts.map(([k, v, href]) => <div key={k}><dt className="text-ink-3">{k}</dt><dd className="mt-0.5 text-ink">{href ? <Link href={href} className="underline-offset-2 hover:text-saffron hover:underline">{v}</Link> : v}</dd></div>)}</dl>
          <p className="mt-5 max-w-2xl text-[15px] leading-[1.75] text-ink-2">{B.description}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3"><a href={B.url} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-5 text-[14px] font-medium text-white transition hover:opacity-90">Read its first chapters at Ananda Sambada<ArrowUpRight size={16} /></a><span className="text-[13px] text-ink-3">{B.status}.</span></div>
          <section className="mt-12"><h2 className="border-b border-line pb-2.5 text-[17px] font-semibold text-ink">What the chapters tell</h2>
            <ol>{B.chapters.map((c) => <li key={c.n} className="grid grid-cols-[34px_minmax(0,1fr)] border-b border-line py-5"><span className="pt-px text-[15px] tabular-nums text-saffron">{c.n}</span><div><h3 className="text-[16px] font-medium leading-snug text-ink">{c.title}</h3><p className="mt-1.5 max-w-2xl text-[14.5px] leading-[1.7] text-ink-2">{c.text}</p></div></li>)}</ol>
          </section>
          <p className="mt-8 text-[14px] leading-relaxed text-ink-2">His life is also told in this archive: <Link href="/teachings/articles/his-early-life" className="font-medium text-saffron underline-offset-2 hover:underline">His early life</Link>, and the <Link href="/gurudeva/timeline" className="font-medium text-saffron underline-offset-2 hover:underline">Life Timeline</Link>.</p>
        </div>
      </div>
    </div>
  );
}
