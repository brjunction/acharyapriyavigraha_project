/* The page of one language: a greeting in it, what will be read there, the books already in it, and how to help. */
import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Headphones, Quote } from "lucide-react";
import { Rows } from "@/components/hub/door";
import { picSet } from "@/lib/pic";
import { STATUS_LABEL, type Lang } from "@/lib/languages";
import type { Words } from "@/lib/content/his-words";

export function LanguageHome({ l, welcome, intro, books, words }: { l: Lang; welcome: string; intro: string; books: { slug: string; title: string; cover_url: string | null }[]; words?: Words }) {
  return (
    <div className="bg-white">
      <section className="border-b border-[#efe4cf] bg-[radial-gradient(70%_130%_at_50%_0%,#fff8ea,#f6e5c6)] px-5 py-16 text-center sm:py-24">
        <p className="text-[13.5px] text-[#a05a1c]">{l.native === l.name ? l.name : `${l.native} · ${l.name}`} · {STATUS_LABEL[l.status]}</p>
        <h1 lang={l.code} className="rise mx-auto mt-4 max-w-[20em] text-[31px] leading-[1.3] text-saffron-ink sm:text-[42px]">{welcome}</h1>
        <p lang={l.code} className="rise mx-auto mt-4 max-w-[34rem] text-[16px] leading-[1.75] text-ink-2">{intro}</p>
      </section>
      <div className="mx-auto max-w-[1080px] px-5 pb-24 sm:px-8">
        {books.length > 0 && <section className="pt-14"><h2 className="text-[20px] text-ink sm:text-[22px]">Books in {l.name}</h2>
          <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4 lg:grid-cols-5">{books.map((b) => (
            <Link key={b.slug} href={`/books/${b.slug}`} className="group block"><span className="block aspect-[2/3] overflow-hidden rounded-[4px_10px_10px_4px] bg-band shadow-[0_22px_34px_-22px_rgba(60,25,5,.7)] transition duration-500 group-hover:-translate-y-1">{b.cover_url && /* eslint-disable-next-line @next/next/no-img-element */ <img {...picSet(b.cover_url, "200px")} alt="" loading="lazy" className="h-full w-full object-cover" />}</span><span className="mt-3 block text-[14px] font-medium leading-snug text-ink group-hover:text-saffron">{b.title}</span></Link>))}</div></section>}
        <section className="grid gap-x-16 gap-y-10 pt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <h2 className="text-[20px] text-ink sm:text-[22px]">What will be here</h2>
            <p className="mb-3 mt-1.5 text-[14px] text-ink-2">Each part fills as its translations are reviewed.</p>
            <Rows items={[
              { href: `/${l.code}/lectures`, label: "Lectures", desc: "Titles and summaries", icon: Headphones }, { href: `/${l.code}/quotes`, label: "Quotes", desc: "Translated and reviewed", icon: Quote },
              { href: `/${l.code}/books`, label: "Books", desc: `Published in ${l.name}`, icon: BookOpen }, { href: `/${l.code}/transcriptions`, label: "Transcriptions", desc: "Beside the English original", icon: FileText },
            ]} />
          </div>
          <div className="self-start rounded-[22px] bg-[linear-gradient(150deg,#fdf8ee,#f8ebd2)] p-7 ring-1 ring-[#efdfc0] sm:p-8">
            <h2 className="text-[19px] text-saffron-ink">Help translate into {l.name}</h2>
            <p className="mt-2 text-[14px] leading-[1.7] text-ink-2">Translators work paragraph by paragraph, with a reviewer for every language.</p>
            <Link href="/about/contact" className="btn btn-primary mt-6">Join the team<ArrowRight size={15} /></Link>
          </div>
        </section>
        {words && <figure className="mx-auto max-w-[44rem] pt-20 text-center">
          <blockquote className="font-[family-name:var(--font-reading-serif)] text-[22px] leading-[1.5] text-ink sm:text-[26px]">{words.text}</blockquote>
          <figcaption className="mt-4 text-[13px] text-ink-3">{words.href ? <Link href={words.href} className="underline-offset-4 hover:text-saffron hover:underline">{[words.source, words.note].filter(Boolean).join(", ")}</Link> : [words.source, words.note].filter(Boolean).join(", ")}</figcaption>
        </figure>}
      </div>
    </div>
  );
}
