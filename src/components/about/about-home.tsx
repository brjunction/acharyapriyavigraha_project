/* About this website: its name, how it began, what it holds, how it is kept, and the people behind it. */
import Link from "next/link";
import { ArrowRight, BookOpen, Clapperboard, FileText, Headphones, Image as ImageIcon, Landmark, Network, NotebookPen, Quote } from "lucide-react";
import { SITE } from "@/lib/data";
import { getMenus } from "@/lib/menus-server";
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
            <p className="mt-5 text-[16px] leading-[1.75] text-[#4d3c2e] [text-wrap:pretty] sm:text-[17px]">Here you can hear, read and see Śrī Śrīmad Gour Govinda Swāmī Gurudeva: his lectures, his books, his diary and his photographs, gathered in one place and free for everyone.</p>
            <Link href="/teachings/audio" className="group mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#853500] px-6 text-[14px] font-medium text-white transition hover:bg-[#6b2a00]">Hear Śrīla Gurudeva<ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></Link>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/gurudeva-seated-1.webp" width={1400} height={948} alt="Śrīla Gurudeva seated, his hands folded" fetchPriority="high" className="h-auto w-full rounded-[20px] shadow-[0_40px_60px_-44px_rgba(70,30,5,.9)]" />
        </div>
      </section>

      <section className={s.verse}>
        <div className={`${W} grid gap-8 py-14 sm:py-[72px] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-20`}>
          <div>
            <p lang="sa-Latn" className={`${s.gentium} text-[30px] leading-[1.3] text-[#ffe3b0] sm:text-[42px]`}>tava kathāmṛtaṁ<br />tapta-jīvanaṁ</p>
            <p className="mt-5 max-w-[32rem] text-[15.5px] leading-[1.75] text-[#fbe6cd] [text-wrap:pretty] sm:text-[16.5px]">{SITE.verseTranslation}</p>
            <p className="mt-3 text-[13.5px] text-[#eec493]">{SITE.verseSource}</p>
            <p className="mt-6 text-[15.5px] font-medium text-white">Taptajīvanam takes its name from this verse.</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/gallery/large/222.webp" alt="Śrīla Gurudeva speaking on Śrīmad-Bhāgavatam" loading="lazy" className="h-auto w-full rounded-[20px]" />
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
        <div className={`${W} grid gap-x-16 gap-y-6 py-14 sm:py-[72px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]`}>
          <h2 className="text-[24px] leading-tight text-ink sm:text-[30px]">Our mission</h2>
          <div>
            <p className={`${s.gentium} text-[20px] leading-[1.6] text-[#4c1b00] [text-wrap:pretty] sm:text-[23px]`}>To assist Śrīla Gurudeva in his service to his spiritual master, His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda, by explaining to everyone how Śrīla Prabhupāda imparted everything in his books.</p>
            <p className="mt-5 text-[16px] leading-[1.75] text-ink-2 [text-wrap:pretty]">We aspire to inspire devotees on the path of pure loving service to Śrī Guru and Śrī Kṛṣṇa, through the words of Śrīla Gurudeva.</p>
            <Link href="/about/mission" className="group mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-saffron">Mission and principles<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link>
          </div>
        </div>
      </section>

      <section className={`${W} py-14 sm:py-20`}>
        <h2 className="text-[24px] text-ink sm:text-[30px]">The people behind it</h2>
        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          {[{ href: "/about/founder", img: "/photos/haladhara-garland.webp", pos: "50% 2%", at: "Founder of Taptajīvanam", t: "Śrīla Haladhara Swāmī Guru Mahārāja", c: "text-saffron", go: "His life and service" }, { href: "/thank-list", img: "/photos/gallery/large/257.webp", pos: "50% 30%", at: "Our Thank List", t: "The devotees who built this archive", c: "text-[#a3365e]", go: "See the names" }].map((x) => (
            <Link key={x.href} href={x.href} className="group overflow-hidden rounded-[20px] bg-white ring-1 ring-[#efe0ca] transition hover:shadow-[0_30px_50px_-36px_rgba(90,40,5,.6)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="block aspect-[16/9] overflow-hidden"><img src={x.img} alt="" loading="lazy" style={{ objectPosition: x.pos }} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]" /></span>
              <span className="block px-6 py-6 sm:px-7"><span className={`block text-[13.5px] font-medium ${x.c}`}>{x.at}</span><span className="mt-1.5 block text-[20px] font-semibold leading-snug tracking-[-0.02em] text-ink sm:text-[22px]">{x.t}</span><span className={`mt-3 inline-flex items-center gap-1.5 text-[14px] font-medium ${x.c}`}>{x.go}<ArrowRight size={16} className="transition group-hover:translate-x-1" /></span></span>
            </Link>))}
        </div>
        {extra.length > 0 && <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-2 text-[14px]">{extra.map((l) => <li key={l.href}><Link href={l.href} className="font-medium text-saffron underline-offset-4 hover:underline">{l.label}</Link></li>)}</ul>}
      </section>
      <More at="/about" />
    </div>
  );
}
