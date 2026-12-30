/* Śrīla Haladhara Swāmī Guru Mahārāja among the disciples of Śrīla Gurudeva. His biography and photographs are
   the ones kept in the Studio (Disciples); only their setting is made here. The founder's page tells of Taptajīvanam. */
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { VMask } from "@/components/motifs";
import { Render } from "@/components/cms/doc";
import type { Img, Item } from "@/lib/archive/config";
import { W } from "./more";
import { Years } from "./years";
import s from "./about.module.css";

export const GURU_MAHARAJA = "hh-haladhara-swami-maharaja";
const NAME = "Śrīla Haladhara Swāmī Guru Mahārāja";
const FACTS = [["Met the devotees", "Bhubaneswar, 1992"], ["Name at initiation", "Halāyudha Dāsa"], ["Sannyāsa", "20 March 2016"], ["Preaches in", "Odia, Hindi and English"]];
/** The shapes of his photographs, in the order they are shown; the tall one, at Śrīla Gurudeva's puṣpa-samādhi, stands beside his life. */
const TALL = "fd9aacf5";
const SHAPES: Record<string, [number, number, number]> = { e2d1aa85: [1, 381, 524], ba19dfd9: [2, 379, 527], "94d9fe58": [3, 387, 516], "03c3190a": [4, 447, 447], "326378f2": [5, 447, 447], ec9282cc: [6, 501, 399] };
const key = (u: string) => /([0-9a-f]{8})-[0-9a-f-]+$/.exec(u)?.[1] || "";
const words = (b: any): string => (b?.content || []).map((c: any) => c.text || "").join("");

type Near = { slug: string; title: string };
export function GuruMaharaja({ item, prev, next, others }: { item: Item; prev: Near | null; next: Near | null; others: Near[] }) {
  const blocks = (item.body || []) as any[]; const source = blocks.length > 0 && /^\[Biography from/i.test(words(blocks[0]));
  const life = (source ? blocks.slice(1) : blocks).map((b) => (b.type === "paragraph" ? { ...b, props: {} } : b));
  const all = (item.images || []) as Img[]; const tall = all.find((x) => key(x.url) === TALL);
  const photos = all.filter((x) => x !== tall).map((x) => { const k = SHAPES[key(x.url)]; return k ? { ...x, w: k[1], h: k[2] } : x; }).sort((a, b) => (SHAPES[key(a.url)]?.[0] || 99) - (SHAPES[key(b.url)]?.[0] || 99));
  return (
    <div className="bg-white">
      <section className={s.dawn}>
        <div className={s.stageGrid}>
          <div className={s.stageWords}>
            <Link href="/gurudeva" className="group inline-flex items-center gap-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/photos/gurudeva-portrait.webp" alt="" className="size-14 rounded-2xl bg-white object-cover shadow-[0_0_0_3px_#fff,0_0_0_4px_#e6c48e]" />
              <span><span className="block text-[13px] text-[#7a6248]">Disciple of</span><span className="block text-[15.5px] font-semibold text-saffron underline-offset-4 group-hover:underline">Śrīla Gurudeva</span></span>
            </Link>
            <h1 className="mt-6 text-[29px] leading-[1.14] text-[#3d1a04] sm:text-[36px] lg:text-[42px]">Śrīla Haladhara Swāmī<br />Guru Mahārāja</h1>
            <p className="mt-4 max-w-[29rem] text-[15.5px] leading-[1.7] text-[#5b4331] sm:text-[16.5px]">He travels and preaches all around the world the teachings of Śrīla Gurudeva and Śrīla Prabhupāda.</p>
            <Link href="/about/founder" className="group mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#853500] px-6 text-[14px] font-medium text-white transition hover:bg-[#6b2a00]">Founder of Taptajīvanam<ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></Link>
          </div>
          <div className={s.figure}>
            <VMask name="mandala-saffron" className={s.halo} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/haladhara-cutout.webp" width={883} height={1036} alt={NAME} fetchPriority="high" />
          </div>
        </div>
      </section>

      <section className={`${W} py-12 sm:py-16`}>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-5 border-b border-[#efe4cf] pb-8 md:flex md:justify-between">{FACTS.map(([t, d]) => <div key={t}><dt className="text-[13px] text-ink-3">{t}</dt><dd className="mt-0.5 text-[15.5px] font-semibold tracking-[-0.01em] text-ink">{d}</dd></div>)}</dl>
        <div className={`mt-10 grid gap-10 sm:mt-14 ${tall ? "lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-[72px]" : ""}`}>
          {life.length > 0 && <div>
            <h2 className="text-[24px] text-ink sm:text-[28px]">His life</h2>
            <div className="reading mt-4 max-w-[42rem]"><Render doc={life} /></div>
            {source && <p className="mt-6 text-[13px] text-ink-3">Biography from the ISKCON Leaders website.</p>}
          </div>}
          {tall && <figure className="lg:sticky lg:top-24 lg:self-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tall.url} width={990} height={1401} alt={`${NAME} with folded hands before the puṣpa-samādhi of Śrīla Gurudeva`} loading="lazy" className="h-auto w-full rounded-[20px]" />
            <figcaption className="mt-3 text-[13.5px] text-ink-2">Before the puṣpa-samādhi of Śrīla Gurudeva</figcaption>
          </figure>}
        </div>
      </section>

      {photos.length > 0 && <section className="border-y border-[#efe4cf] bg-[#fbf7ef]"><div className={`${W} grid gap-6 py-12 sm:py-16 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14`}><h2 className="text-[24px] leading-tight text-ink sm:text-[28px]">Through the years</h2><Years images={photos} name={NAME} /></div></section>}

      <nav aria-label="Other disciples" className={`${W} py-10 sm:py-12`}>
        <div className="flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-[17px] text-ink">More disciples of Śrīla Gurudeva</h2><Link href="/gurudeva/disciples" className="text-[14px] font-medium text-saffron underline-offset-4 hover:underline">All the disciples</Link></div>
        {others.length > 0 && <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">{others.map((x) => <li key={x.slug}><Link href={`/gurudeva/disciples/${x.slug}`} className="text-ink-2 underline-offset-4 hover:text-saffron hover:underline">{x.title}</Link></li>)}</ul>}
        {(prev || next) && <div className="mt-7 grid grid-cols-2 gap-6 border-t border-line pt-5 text-[14px] font-medium">{prev ? <Link href={`/gurudeva/disciples/${prev.slug}`} className="group flex items-center gap-2.5 text-ink hover:text-saffron"><ArrowLeft size={16} className="shrink-0 text-[#c08a4a] transition group-hover:-translate-x-0.5" />{prev.title}</Link> : <span />}{next && <Link href={`/gurudeva/disciples/${next.slug}`} className="group flex items-center justify-end gap-2.5 text-right text-ink hover:text-saffron">{next.title}<ArrowRight size={16} className="shrink-0 text-[#c08a4a] transition group-hover:translate-x-0.5" /></Link>}</div>}
      </nav>
    </div>
  );
}
