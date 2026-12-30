/* The founder's page. Every sentence of his biography is the text the site has always carried, only set out by year. */
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { Ornament, VMask } from "@/components/motifs";
import { FounderLife } from "./founder-life";
import { More, W } from "./more";
import s from "./about.module.css";

const NAME = "Śrīla Haladhara Swāmī Guru Mahārāja";
const FACTS: [string, string, string?][] = [["Disciple of", "Śrīla Gurudeva", "/gurudeva"], ["Grand-disciple of", "Śrīla Prabhupāda", "/gurudeva/srila-prabhupada"], ["Sannyāsa", "20 March 2016"], ["Preaches in", "Odia, Hindi and English"]];
const LINE = [
  { href: "/gurudeva/srila-prabhupada", src: "/legacy/prabhupada.webp", name: "Śrīla Prabhupāda", text: "Founder-Ācārya of ISKCON", pos: "0% 0%" },
  { href: "/gurudeva", src: "/photos/gurudeva-portrait.webp", name: "Śrīla Gurudeva", text: "Śrī Śrīmad Gour Govinda Swāmī, disciple of Śrīla Prabhupāda", pos: "50% 50%" },
  { href: null, src: "/photos/haladhara.webp", name: NAME, text: "Disciple of Śrīla Gurudeva, founder of Taptajīvanam", pos: "50% 50%" },
];
/** Recordings of him that are already among the site's videos. */
const FILMS = [
  { slug: "glorification-of-sri-srimad-gour-govinda-swami-odia-iskcon-bhubaneswar-12th-sep-2026-2026", title: "Glorification of Śrīla Gurudeva", note: "ISKCON Bhubaneswar, 12 September 2026, in Odia", time: "43 min" },
  { slug: "glorification-of-srila-gour-govinda-swami-maharaj-hh-haladhara-swami-maharaja-16-09-23", title: "Glorification of Śrīla Gurudeva", note: "16 September 2023" },
  { slug: "vyas-puja-glorification-by-hh-haladhara-swami-maharaj-presented-in-hindi", title: "Vyāsa-pūjā glorification", note: "In Hindi", time: "14 min" },
  { slug: "glorification-of-sri-srimad-gour-govinda-swami-on-92nd-holy-appearance-day-hh-haladhara-sw", title: "Glorification on the 92nd holy appearance day", note: "Śrīla Gurudeva’s appearance day" },
  { slug: "special-class-by-hh-haladhara-swami-maharaj-iskcon-farmington-hills", title: "A special class", note: "ISKCON Farmington Hills", time: "2 h 10 min" },
];
const P = ({ children }: { children: React.ReactNode }) => <p className="mt-3.5 max-w-[42rem] text-[15.5px] leading-[1.75] text-ink-2 [text-wrap:pretty] sm:text-[16px]">{children}</p>;

const CHAPTERS = [
  { year: "1992", title: "Meeting the devotees", body: (
    <>
      <P>Śrīla Haladhara Swāmī Guru Mahārāja was born and brought up in Odisha, India. He came into contact with the devotees at ISKCON Bhubaneswar in 1992.</P>
      <figure className="mt-6 max-w-[42rem]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/gallery/large/54.webp" alt="ISKCON Bhubaneswar seen from above" loading="lazy" className="aspect-[16/9] w-full rounded-2xl object-cover object-[50%_56%]" />
        <figcaption className="mt-2.5 text-[13px] text-ink-3">ISKCON Bhubaneswar</figcaption>
      </figure>
    </>) },
  { year: "1993", title: "Initiation", body: (
    <>
      <P>He was initiated in 1993, receiving the name Halāyudha Dāsa. Soon after joining the temple as a full-time devotee he served in the travelling saṅkīrtana party, and he also served as head pūjārī of Śrī Śrī Kṛṣṇa-Balarāma Temple in Bhubaneswar.</P>
      <P>Following the personal instructions of his spiritual master, he began preaching the teachings of Śrīmad-Bhāgavatam in Odia. He preaches mainly in Odia, Hindi and English.</P>
    </>) },
  { year: "2016", title: "Sannyāsa and preaching", body: (
    <div className="grid gap-x-9 sm:grid-cols-[minmax(0,1fr)_250px]">
      <div>
      <P>His selfless mood, loving service and inspiring dedication led to his acceptance of the renounced order of life, sannyāsa, on 20 March 2016, from His Holiness Rādhā-Govinda Swāmī Mahārāja at Śrī Śrī Kṛṣṇa-Balarāma Temple, ISKCON Bhubaneswar.</P>
      <P>He travels frequently to European and Asian countries to propagate the glories and teachings of His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda and of his revered spiritual master, Śrī Śrīmad Gour Govinda Swāmī Gurudeva.</P>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/photos/haladhara-garland.webp" width={1200} height={1800} alt={NAME} loading="lazy" className="mt-6 h-auto w-full max-w-[340px] rounded-2xl sm:mt-4" />
    </div>) },
  { year: "2019", title: "The wish for Taptajīvanam", wish: true, body: (
    <div className={`${s.wish} mt-3 lg:mt-2`}>
      <VMask name="mandala-saffron" className={s.mandala} />
      <h3 className="text-[21px] leading-snug text-white sm:text-[25px]">The wish for Taptajīvanam</h3>
      <p className={`${s.gentium} mt-4 max-w-[38rem] text-[18.5px] leading-[1.6] text-[#fff3e0] [text-wrap:pretty] sm:text-[20px]`}>In 2019, during his European tour at ISKCON New Māyāpura in France, Śrīla Haladhara Swāmī Guru Mahārāja expressed his cherished desire to create a platform where all the audio lectures of his spiritual master would be available to everyone.</p>
      <p className="mt-4 max-w-[38rem] text-[15px] leading-[1.7] text-[#fbe0c0] [text-wrap:pretty]">He wished to explain the mission of his spiritual master, emphasising that everything is present in Śrīla Prabhupāda’s books and that there is no need to seek teachings outside of ISKCON.</p>
      <Link href="/teachings/audio" className="group mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium text-[#6b2a00] transition hover:bg-[#fbecd0]">Hear the lectures<ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></Link>
    </div>) },
  { year: "2020", title: "A small offering every day", body: (
    <>
      <P>In 2020, with the help of his disciples and followers, he began curating daily selections of quotes and lectures, which are turned into small audio clips that capture the essence of Gurudeva’s teachings.</P>
      <Link href="/gurudeva/diaries" className="group mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-saffron">Śrīla Gurudeva’s Diary<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link>
    </>) },
];

export function Founder() {
  return (
    <div className="bg-white">
      <section className={s.stage}>
        <div className={s.stageGrid}>
          <div className={s.stageWords}>
            <p className="text-[14px] font-medium text-saffron">Founder of Taptajīvanam</p>
            <h1 className="mt-3 text-[29px] leading-[1.14] text-[#3d1a04] sm:text-[36px] lg:text-[42px]">Śrīla Haladhara Swāmī<br />Guru Mahārāja</h1>
            <p className="mt-5 max-w-[30rem] text-[15.5px] leading-[1.7] text-[#5b4331] sm:text-[16.5px]">ISKCON Guru and Sannyāsī, he travels and preaches Kṛṣṇa consciousness all around the world, sharing the teachings of Śrīla Prabhupāda and Śrī Śrīmad Gour Govinda Swāmī Gurudeva.</p>
          </div>
          <div className={s.figure}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/haladhara-smiling.webp" width={1000} height={1672} alt={NAME} fetchPriority="high" />
          </div>
        </div>
        <div className={s.facts}><dl>{FACTS.map(([t, d, h]) => <div key={t}><dt className="text-[13px] text-ink-3">{t}</dt><dd className="mt-0.5 text-[15px] font-semibold tracking-[-0.01em] text-ink">{h ? <Link href={h} className="underline decoration-[#d9a15a]/60 underline-offset-4 transition hover:text-saffron hover:decoration-[#853500]">{d}</Link> : d}</dd></div>)}</dl></div>
      </section>

      <section className={`${W} py-12 text-center sm:py-16`}>
        <Ornament className="mx-auto" />
        <p className={`${s.gentium} mx-auto mt-6 max-w-[46rem] text-[19px] leading-[1.65] text-[#3b2a1c] [text-wrap:pretty] sm:text-[22px]`}>We offer our repeated obeisances unto the lotus feet of Śrīla Haladhara Swāmī Guru Mahārāja, our spiritual master, our eternal shelter and well-wisher.</p>
        <p className="mx-auto mt-5 max-w-[44rem] text-justify text-[15px] leading-[1.75] text-ink-2 [text-wrap:pretty] sm:text-[15.5px]">We are grateful and indebted to Śrī Guru Mahārāja for being our guide in this material world, which is compared to a deep dark well. He guides us through the light of the teachings of the previous ācāryas and the holy scriptures, instructing us in the secrets of <span className="whitespace-nowrap">nāma-sevā</span> and <span className="whitespace-nowrap">guru-sevā</span>, and setting a divine example for us to follow.</p>
      </section>

      <figure className={s.walk}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/haladhara-walking.webp" srcSet="/photos/haladhara-walking-sm.webp 1200w, /photos/haladhara-walking.webp 2400w" sizes="(min-width: 1180px) 1132px, 100vw" width={2400} height={1350} alt={`${NAME} walking with the brahmacārīs, his sannyāsa staff in his hand`} loading="lazy" />
        <figcaption className="mt-3 px-5 text-[13.5px] text-ink-2 sm:px-6 sm:text-center min-[1180px]:px-0">Śrīla Haladhara Swāmī Guru Mahārāja walking with the brahmacārīs</figcaption>
      </figure>

      <section className="border-y border-[#efe4cf] bg-[linear-gradient(180deg,#fdf6ea,#fbead2)]">
        <div className={`${W} py-12 sm:py-14`}>
          <h2 className="text-[21px] text-ink sm:text-center sm:text-[24px]">His disciplic line</h2>
          <ol className={`${s.line} reveal mt-9`}>
            {LINE.map((t) => (
              <li key={t.name} className={s.link} data-go={t.href ? "" : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <span className={s.pic}><img src={t.src} alt="" loading="lazy" style={{ objectPosition: t.pos }} /></span>
                <div><p className="text-[16px] font-semibold tracking-[-0.01em] text-ink">{t.href ? <Link href={t.href} className="after:absolute after:inset-0 hover:text-saffron">{t.name}</Link> : t.name}</p><p className="mx-auto mt-1 max-w-[17rem] text-[13.5px] leading-snug text-ink-2">{t.text}</p></div>
              </li>))}
          </ol>
        </div>
      </section>

      <section className={`${W} py-14 sm:py-20`}>
        <h2 className="mb-9 text-[24px] text-ink sm:mb-12 sm:text-[30px]">His life and service</h2>
        <FounderLife chapters={CHAPTERS} />
      </section>

      <section className="relative isolate overflow-hidden border-y border-[#efe4cf] bg-[linear-gradient(120deg,#fdf3e3,#fbe3c4)]">
        <VMask name="mandala-half-curve" className="absolute -right-24 -top-24 -z-10 size-[420px] text-[#c2621d] opacity-[.09]" />
        <div className={`${W} grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16 lg:py-[72px]`}>
          <div>
            <h2 className="text-[24px] leading-tight text-[#4c1b00] sm:text-[30px]">Simple living, high thinking</h2>
            <p className="mt-4 text-[15.5px] leading-[1.75] text-[#5b4331] [text-wrap:pretty] sm:text-[16px]">Through thirty years of devotional life he has exemplified “simple living, high thinking”, and strongly emphasises the utmost importance of serving the spiritual master (śrī guru-sevā) and chanting the holy names of the Lord <span className="whitespace-nowrap">(śrī nāma-sevā)</span> without compromise.</p>
          <dl className="mt-8 grid overflow-hidden rounded-2xl bg-white/75 shadow-[0_30px_50px_-40px_rgba(110,50,5,.7)] ring-1 ring-white sm:grid-cols-2">
            {[["Śrī guru-sevā", "Serving the spiritual master"], ["Śrī nāma-sevā", "Chanting the holy names of the Lord"]].map(([t, d], i) => (
              <div key={t} className={`px-7 py-7 sm:px-8 sm:py-10 ${i ? "border-t border-[#f0dcbd] sm:border-l sm:border-t-0" : ""}`}><dt className={`${s.gentium} text-[26px] leading-tight text-[#853500] sm:text-[29px]`}>{t}</dt><dd className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{d}</dd></div>))}
          </dl>
          </div>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/haladhara-samadhi.webp" width={1400} height={788} alt={`${NAME} offering worship at the puṣpa-samādhi of Śrīla Gurudeva`} loading="lazy" className="h-auto w-full rounded-[20px]" />
            <figcaption className="mt-3 text-[13.5px] text-[#7a5a3c]">Offering worship at Śrīla Gurudeva’s puṣpa-samādhi in Śrīdhāma Māyāpur</figcaption>
          </figure>
        </div>
      </section>

      <section className={`${W} grid gap-8 py-14 sm:py-20 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-[72px]`}>
        <div>
          <h2 className="text-[24px] leading-tight text-ink sm:text-[28px]">Hear him glorify Śrīla Gurudeva</h2>
          <a href="https://www.youtube.com/@HaladharaSwami" target="_blank" rel="noreferrer" className="group mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-saffron">His YouTube channel<ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></a>
        </div>
        <ul className="border-t border-line">
          {FILMS.map((f) => (
            <li key={f.slug} className="border-b border-line"><Link href={`/teachings/videos/${f.slug}`} className="group flex items-center gap-4 py-4 sm:gap-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#fbecd6] text-[#853500] transition duration-300 group-hover:bg-[#853500] group-hover:text-white"><Play size={16} fill="currentColor" className="translate-x-px" /></span>
              <span className="min-w-0 flex-1"><span className="block text-[15.5px] font-semibold leading-snug tracking-[-0.01em] text-ink transition group-hover:text-saffron">{f.title}</span><span className="mt-0.5 block text-[13.5px] text-ink-2">{f.note}</span></span>
              {f.time && <span className="shrink-0 text-[13px] tabular-nums text-ink-3">{f.time}</span>}
            </Link></li>))}
        </ul>
      </section>
      <More at="/about/founder" />
    </div>
  );
}
