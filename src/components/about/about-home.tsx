/* About this website: its name, how it began, what it holds, how it is kept, and the people behind it. */
import Link from "next/link";
import { ArrowRight, BookOpen, Clapperboard, FileText, Headphones, Image as ImageIcon, Landmark, Network, NotebookPen, Quote } from "lucide-react";
import { SITE } from "@/lib/data";
import { getMenus } from "@/lib/menus-server";
import { VMask } from "@/components/motifs";
import { More, SMALL, W } from "./more";
import s from "./about.module.css";

const HOLDS = [
  ["/teachings/audio", Headphones, "Audio lectures", "By year, place, scripture and type"], ["/teachings/videos", Clapperboard, "Videos", "Lectures and excerpts on film"], ["/teachings/books", BookOpen, "Books", "To read here, chapter by chapter"],
  ["/gurudeva/diaries", NotebookPen, "His Diary", "His prayers to Śrī Gopāl Jiu"], ["/teachings/quotes", Quote, "Quotes", "By subject, each with its source"], ["/tattva", Network, "Tattva", "Every subject, gathered in one place"],
  ["/gurudeva/gallery", ImageIcon, "Gallery", "Photographs of Śrīla Gurudeva"], ["/gurudeva/smriti-bhavan", Landmark, "Smṛti Bhavan", "His belongings and his places"], ["/teachings/articles", FileText, "Articles", "Essays by many authors"],
] as const;
export const PRINCIPLES: [string, string][] = [
  ["His words stay his own", "Śrīla Gurudeva’s words are never altered. A transcription keeps the wording of the recording."],
  ["Everything has its source", "A quote or an excerpt says where it comes from: the lecture, the date and the place."],
  ["Everything is connected", "A lecture leads to its verses, its subjects, its place and its year."],
  ["Open to everyone", "The whole archive is free to hear and to read, wherever one lives."],
];

export async function AboutHome() {
  const menu = (await getMenus()).find((m) => m.key === "about");
  // a page added to the About menu in the Studio is offered here too
  const known = new Set(["/about", "/about/founder", "/thank-list", "/about/contact", ...SMALL.map((x) => x[0])]);
  const extra = (menu?.groups || []).flatMap((g) => g.links).filter((l) => !known.has(l.href));
  return (
    <div className="bg-white">
      <section className="border-b border-[#efe4cf] bg-[linear-gradient(120deg,#fdf8ef,#fbead2)]">
        <div className={`${W} grid gap-10 py-11 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)] lg:items-center lg:gap-16`}>
          <div>
            <h1 className="text-[31px] leading-[1.1] text-ink sm:text-[42px]">About Taptajīvanam</h1>
            <p className="mt-5 text-[16px] leading-[1.75] text-[#4d3c2e] [text-wrap:pretty] sm:text-[17px]">Taptajīvanam was conceived in 2019 by Śrīla Haladhara Swāmī Guru Mahārāja, to make his spiritual master’s lectures available to everyone. It opened to the public in 2020, built by disciples, grand-disciples and followers around the world.</p>
            <Link href="/teachings/audio" className="group mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#853500] px-6 text-[14px] font-medium text-white transition hover:bg-[#6b2a00]">Hear Śrīla Gurudeva<ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></Link>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/gurudeva-seated-1.webp" width={1400} height={948} alt="Śrīla Gurudeva seated, his hands folded" fetchPriority="high" className="h-auto w-full rounded-[20px] shadow-[0_40px_60px_-44px_rgba(70,30,5,.9)]" />
        </div>
      </section>

      <section className={s.verse}>
        <VMask name="mandala-saffron" className={s.mandala} />
        <div className={`${W} grid gap-8 py-14 sm:py-[72px] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-20`}>
          <div>
            <p lang="sa-Latn" className={`${s.gentium} text-[30px] leading-[1.3] text-[#ffe3b0] sm:text-[42px]`}>tava kathāmṛtaṁ<br />tapta-jīvanaṁ</p>
            <p className="mt-5 max-w-[32rem] text-[15.5px] leading-[1.75] text-[#fbe6cd] [text-wrap:pretty] sm:text-[16.5px]">{SITE.verseTranslation}</p>
            <p className="mt-3 text-[13.5px] text-[#eec493]">{SITE.verseSource}</p>
          </div>
          <div className="border-t border-[#ffd98a]/30 pt-7 lg:border-l lg:border-t-0 lg:py-3 lg:pl-14 lg:pt-3">
            <h2 className="text-[20px] !text-white sm:text-[22px]">The name</h2>
            <p className="mt-3 text-[15.5px] leading-[1.75] text-[#fbe6cd] [text-wrap:pretty]">The name comes from the verse <span className="whitespace-nowrap">tava kathāmṛtaṁ tapta-jīvanaṁ</span>: the nectar of the Lord’s words is the life of those who suffer in this world.</p>
          </div>
        </div>
      </section>

      <section className={`${W} py-14 sm:py-20`}>
        <h2 className="text-[24px] text-ink sm:text-[30px]">What you will find here</h2>
        <ul className="mt-7 grid border-t border-line sm:grid-cols-2 sm:gap-x-12 lg:grid-cols-3">
          {HOLDS.map(([h, I, t, d]) => (
            <li key={h} className="border-b border-line"><Link href={h} className="group flex items-center gap-4 py-[18px]">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#fbecd6] text-[#853500] transition duration-300 group-hover:bg-[#853500] group-hover:text-white"><I size={19} strokeWidth={1.8} /></span>
              <span className="min-w-0 flex-1"><span className="block text-[15.5px] font-semibold tracking-[-0.01em] text-ink transition group-hover:text-saffron">{t}</span><span className="mt-0.5 block text-[13.5px] leading-snug text-ink-2">{d}</span></span>
              <ArrowRight size={16} className="shrink-0 text-[#d9b98c] transition group-hover:translate-x-1 group-hover:text-saffron" /></Link></li>))}
        </ul>
      </section>

      <section className="border-y border-[#efe4cf] bg-[#fbf7ef]">
        <div className={`${W} py-14 sm:py-[72px]`}>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3"><h2 className="text-[24px] text-ink sm:text-[30px]">How it is kept</h2><Link href="/about/mission" className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-saffron">Mission and principles<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link></div>
          <dl className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map(([t, d]) => <div key={t} className="border-t-2 border-[#d9a15a] pt-4"><dt className="text-[16px] font-semibold leading-snug tracking-[-0.01em] text-ink">{t}</dt><dd className="mt-2 text-[14.5px] leading-[1.65] text-ink-2">{d}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className={`${W} py-14 sm:py-20`}>
        <h2 className="text-[24px] text-ink sm:text-[30px]">The people behind it</h2>
        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          <Link href="/about/founder" className={`${s.stage} ${s.stageCard} group grid min-h-[270px] grid-cols-[minmax(0,1fr)_42%] rounded-[20px]`}>
            <span className="flex flex-col self-center py-7 pl-6 sm:pl-9"><span className="text-[13.5px] font-medium text-[#ffd98a]">Founder of Taptajīvanam</span><span className="mt-2 text-[20px] font-semibold leading-snug tracking-[-0.02em] sm:text-[24px]">Śrīla Haladhara Swāmī Guru Mahārāja</span><span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#ffe3b0]">His life and service<ArrowRight size={16} className="transition group-hover:translate-x-1" /></span></span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/haladhara-cutout.webp" alt="" loading="lazy" className="mt-6 self-end sm:pr-5" />
          </Link>
          <Link href="/thank-list" className={`${s.night} group flex min-h-[270px] flex-col justify-center rounded-[20px] px-6 py-8 sm:px-9`}>
            <VMask name="mandala-gold" className="absolute -bottom-24 -right-20 -z-10 size-[330px] text-[#f0bd68] opacity-25 transition duration-700 group-hover:opacity-40" />
            <span className="text-[13.5px] font-medium text-[#ffd98a]">Our Thank List</span><span className="mt-2 max-w-[22rem] text-[20px] font-semibold leading-snug tracking-[-0.02em] sm:text-[24px]">Disciples, grand-disciples, followers and admirers in many countries</span><span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#ffe3b0]">Read the Thank List<ArrowRight size={16} className="transition group-hover:translate-x-1" /></span>
          </Link>
        </div>
        {extra.length > 0 && <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-2 text-[14px]">{extra.map((l) => <li key={l.href}><Link href={l.href} className="font-medium text-saffron underline-offset-4 hover:underline">{l.label}</Link></li>)}</ul>}
      </section>
      <More at="/about" />
    </div>
  );
}
