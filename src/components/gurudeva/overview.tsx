/* The opening page of Śrīla Gurudeva’s section: his portrait, then every part of the section behind a picture, in the groups of the menu. */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Door, Shot, Group, hub as s } from "@/components/hub/door";
import { LETTER } from "@/lib/prabhupada";
import { getMenus } from "@/lib/menus-server";

const G = "/photos/gallery/large";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export async function GurudevaOverview({ counts }: { counts: Record<string, number> }) {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const projects = (await getMenus()).find((m) => m.key === "gurudeva")?.groups.find((g) => g.title === "Projects")?.links ?? [];
  const n = (k: string, one: string, many: string) => (counts[k] > 1 ? `${counts[k].toLocaleString()} ${many}` : counts[k] === 1 ? `1 ${one}` : undefined);
  return (
    <div className="bg-white">
      <section className="border-b border-[#efe4cf] bg-[linear-gradient(100deg,#fdfaf4_0%,#fbf4e7_52%,#f7e9d0_100%)]">
        <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,1fr)_372px] lg:gap-16">
          <div className="rise">
            <p className="mb-3 text-[11.5px] font-medium uppercase tracking-[0.3em] text-saffron">Śrīla Gurudeva</p>
            <h1 className="max-w-[15em] text-[30px] leading-[1.14] text-ink sm:text-[40px]">Śrī Śrīmad Gour Govinda Swāmī Gurudeva</h1>
            <p className="mt-4 max-w-[36rem] text-[15px] leading-[1.7] text-ink-2">A dear disciple of Śrīla Prabhupāda, born into a family that served Śrī Gopāl Jiu for generations. Here his life is remembered: in his own diary, by those who knew him, in letters and in photographs.</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href="/gurudeva/who-is-srila-gurudeva" className="btn btn-primary !h-11 !px-5">Who is Śrīla Gurudeva<ArrowRight size={15} /></Link>
              <Link href="/gurudeva/timeline" className="btn btn-ghost !h-11 !px-5">Life timeline</Link>
            </div>
          </div>
          <figure className="mx-auto w-full max-w-[372px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/gurudeva-marigold.webp" width={931} height={1400} alt="Śrī Śrīmad Gour Govinda Swāmī Gurudeva, smiling, with a garland of marigolds" className="aspect-[4/5] w-full rounded-[22px] object-cover object-[50%_12%] shadow-[0_0_0_6px_#fff,0_0_0_7px_rgba(133,53,0,.14),0_40px_60px_-34px_rgba(90,40,5,.6)]" />
          </figure>
        </div>
      </section>

      <div className="mx-auto max-w-[1240px] px-5 pb-20 sm:px-8 sm:pb-24">
        <Group title="His life">
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-12">
            <Door className="col-span-2 sm:col-span-2 lg:col-span-4" ratio="aspect-[4/3] sm:max-lg:aspect-[2/1] lg:aspect-[4/3]" href="/gurudeva/who-is-srila-gurudeva" name="Who is Śrīla Gurudeva" desc="His life, and the books about him"><Shot src={`${G}/3.webp`} at="50% 12%" /></Door>
            <Door className="lg:col-span-4" ratio="aspect-square lg:aspect-[4/3]" href="/gurudeva/radha-gopal-jiu" name="His Beloved Deity" desc="Śrī Gopāl Jiu of Gaḍeigiri"><Shot src={`${G}/218.webp`} at="50% 14%" /></Door>
            <Door className="lg:col-span-4" ratio="aspect-square lg:aspect-[4/3]" href="/gurudeva/diaries" name="His Diary" desc="His prayers to Śrī Gopāl Jiu" count={n("diary_entries", "page", "pages")}><Shot src={`${G}/114.webp`} at="50% 42%" /></Door>
            <Door className="col-span-2 lg:col-span-7" ratio="h-[190px] sm:h-[230px]" tone="linear-gradient(120deg,#fbf3e4,#f4e3c5)" href="/gurudeva/timeline" name="Life Timeline" desc="His life, year by year" count={n("life_events", "moment", "moments")}><Years /></Door>
            <Door className="col-span-2 lg:col-span-5" ratio="h-[190px] sm:h-[230px]" tone="linear-gradient(140deg,#f3dfbd,#e9c896)" href="/gurudeva/on-this-day" name="On this day" desc="His life, lectures and diary on today’s date">
              <span className="zoom absolute inset-0 flex items-center justify-center"><span className={s.leaf}><i>{MONTHS[now.getMonth()]}</i><b>{now.getDate()}</b></span></span>
            </Door>
          </div>
        </Group>

        <Group title="Meditation">
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-12">
            <Door className="col-span-2 lg:col-span-5" ratio="aspect-[4/3] lg:aspect-auto lg:h-[300px]" tone="#fff" href="/gurudeva/gallery" name="Gallery" desc="Photographs by occasion" count={n("gallery", "album", "albums")}>
              <span className="zoom absolute inset-0 grid grid-cols-[1.25fr_1fr_1fr] grid-rows-2 gap-1.5">
                {([["186", "50% 20%", "row-span-2"], ["91", "62% 20%", "col-span-2"], ["205", "50% 12%", ""], ["75", "50% 14%", ""]] as const).map(([f, at, c]) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={f} src={`${G}/${f}.webp`} alt="" loading="lazy" className={`h-full min-h-0 w-full object-cover ${c}`} style={{ objectPosition: at }} />))}
              </span>
            </Door>
            <Door className="lg:col-span-4" ratio="aspect-square lg:aspect-auto lg:h-[300px]" href="/gurudeva/smriti-bhavan" name="Smṛti Bhavan" desc="His belongings and everything related to him"><Shot src="/photos/menu-smriti.webp" at="52% 50%" /></Door>
            <Door className="lg:col-span-3" ratio="aspect-square lg:aspect-auto lg:h-[300px]" href="/gurudeva/pastimes-and-glorifications" name="Pastimes & Glorifications" desc="Those who knew him remember and glorify him"><Shot src={`${G}/234.webp`} at="50% 38%" /></Door>
          </div>
        </Group>

        <Group title="Lineage and disciples">
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-4">
            <Door href="/gurudeva/guru-parampara" name="Guru Paramparā" desc="The disciplic succession" ratio="aspect-square" tone="radial-gradient(120% 90% at 50% 0%,#7c3206,#431600)"><Succession /></Door>
            <Door href="/gurudeva/srila-prabhupada" name="Śrīla Prabhupāda" desc="His beloved spiritual master" ratio="aspect-square" tone="radial-gradient(90% 80% at 60% 30%,#fff7e6,#f1dcb6)">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="zoom absolute inset-0"><img src="/legacy/prabhupada.webp" alt="" loading="lazy" className="absolute bottom-0 left-1/2 h-[90%] w-auto max-w-none -translate-x-1/2" /></span>
            </Door>
            <Door href="/gurudeva/disciples" name="Disciples" desc="His initiated disciples" ratio="aspect-square"><Shot src={`${G}/121.webp`} at="78% 20%" /></Door>
            <Door href="/gurudeva/letters" name="Letters" desc="With Śrīla Prabhupāda, disciples and others" ratio="aspect-square" tone="linear-gradient(150deg,#f3e2c4,#e6c898)"><span className={s.sheet}>{LETTER.salutation}<br /><br />{LETTER.paras[0]} {LETTER.paras[1].replace(/[«»]/g, "")}</span></Door>
          </div>
        </Group>

        <Group title="Projects">
          <div className="grid items-start gap-x-10 gap-y-9 lg:grid-cols-12">
            <Door className="sm:max-lg:max-w-[560px] lg:col-span-5" ratio="aspect-[4/3] lg:aspect-auto lg:h-[310px]" href="/gurudeva/projects" name="His temples and goshala" desc="Bhubaneswar, temples and initiatives"><Shot src={`${G}/64.webp`} at="50% 40%" /></Door>
            <ul className="lg:col-span-7">
              {projects.map((p) => <li key={p.href}><Link href={p.href} className={`${s.row} !grid-cols-[minmax(0,1fr)_16px]`}><b>{p.label}</b><ArrowRight size={15} /></Link></li>)}
            </ul>
          </div>
        </Group>
      </div>
    </div>
  );
}

/** Three years of his life on one golden line; the timeline itself tells the rest. */
function Years() {
  return (
    <span className="zoom absolute inset-0">
      <svg viewBox="0 0 640 230" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden><path d="M-10 150C70 150 100 96 186 96S310 152 397 152 480 80 563 80 630 104 660 112" fill="none" stroke="#c98a3c" strokeWidth="1.6" vectorEffect="non-scaling-stroke" /></svg>
      {([["1929", "Appears near Purī", 29, 41.7], ["1975", "Accepts sannyāsa", 62, 66.1], ["1996", "Disappears at Māyāpur", 88, 34.8]] as const).map(([y, t, x, top]) => (
        <span key={y} className="absolute -translate-x-1/2 text-center" style={{ left: `${x}%`, top: `${top}%` }}>
          <span className="mx-auto block size-[11px] -translate-y-1/2 rounded-full border-[3px] border-white bg-saffron shadow-[0_0_0_1px_rgba(133,53,0,.35)]" />
          <span className="mt-1 block text-[21px] font-semibold leading-none tracking-[-.02em] text-saffron-ink sm:text-[25px]">{y}</span>
          <span className="mt-1.5 hidden whitespace-nowrap text-[12px] text-[#7a5a3c] sm:block">{t}</span>
        </span>))}
    </span>
  );
}
/** The end of the succession, as names on one descending line. */
function Succession() {
  return (
    <span className="zoom absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-center text-[#fff1da] sm:gap-[10px]">
      <span aria-hidden className="absolute inset-y-0 left-1/2 w-px bg-gradient-to-b from-transparent via-[#f3c77a]/45 to-transparent" />
      {["Bhaktivinoda", "Gaurakiśora", "Bhaktisiddhānta Sarasvatī", "Śrīla Prabhupāda", "Śrīla Gurudeva"].map((x, i) => <span key={x} className="relative px-2 text-[12px] leading-[1.7] sm:text-[13.5px]" style={{ opacity: .5 + i * .125, background: "#5e2504", fontWeight: i > 2 ? 600 : 400 }}>{x}</span>)}
    </span>
  );
}
