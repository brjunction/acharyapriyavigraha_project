import Link from "next/link";
import { ArrowRight, BookOpen, Play } from "lucide-react";
import { tribute } from "@/lib/content/tribute";
import { FRONT, ROOMS, bare, isPerson, roomOf, type Entry, type RoomKey } from "@/lib/content/tribute-shared";
import { Lotus } from "@/components/lotus-icon";
import { Gallery } from "@/components/archive/gallery";
import { Credit } from "@/components/gurudeva/credit";
import { FilmCard, Go, Quote, Written, isFilm } from "./cards";
import { Library, SearchAll } from "./library";
import { TabRow } from "./tab-row";
import { OfferForm } from "./offer";

const W = "mx-auto max-w-[1180px] px-4 sm:px-6";
const BAND = "border-b border-[#efe4cf] bg-[#fbf7ef]";

/** The way between the four rooms. Vyāsa-pūjā has its own button. */
function Rooms({ at }: { at: RoomKey | null }) {
  return (
    <nav aria-label="Pastimes and Glorifications" className="border-b border-line bg-white">
      <TabRow className={`${W} relative flex items-center gap-1 overflow-x-auto py-2.5 [scrollbar-width:none]`}>
        <Tab href={FRONT} on={!at}>Overview</Tab>
        {ROOMS.map((r) => r.key === "vyasa-puja"
          ? <Link key={r.key} href={r.href} aria-current={at === r.key ? "page" : undefined} className={`order-first mr-2 inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13.5px] font-medium transition sm:order-none sm:ml-auto sm:mr-0 ${at === r.key ? "bg-[#853500] text-white" : "border border-[#853500]/50 text-[#853500] hover:bg-[#853500] hover:text-white"}`}><Lotus size={16} />{r.title}</Link>
          : <Tab key={r.key} href={r.href} on={at === r.key}>{r.title}</Tab>)}
      </TabRow>
    </nav>
  );
}
const Tab = ({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) => <Link href={href} aria-current={on ? "page" : undefined} className={`inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-[13.5px] transition ${on ? "bg-[#f7ecd9] font-medium text-[#6b2a00]" : "text-ink-2 hover:text-ink"}`}>{children}</Link>;
const Head = ({ title, text, href, more }: { title: string; text?: string; href?: string; more?: string }) => <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-6"><div><h2 className="text-[21px] text-ink">{title}</h2>{text && <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-ink-2">{text}</p>}</div>{href && <Link href={href} className="group inline-flex shrink-0 items-center gap-1.5 text-[13.5px] font-medium text-saffron">{more}<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link>}</div>;

/* ------------------------------------------------------------------ the front page */

/** A few from each room, chosen so that every row is full and no name comes twice. */
const pick = (xs: Entry[], n: number) => { const seen = new Set<string>(); return xs.filter((e) => { const k = e.by || e.id; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, n); };

export async function Front() {
  const { entries } = await tribute(); const of = (k: RoomKey) => entries.filter((e) => e.room === k);
  const pastimes = of("pastimes"), memories = of("memories"), glo = of("glorifications"), vp = of("vyasa-puja");
  const names = [...new Set([...glo, ...vp.filter((e) => e.kind === "film")].map((e) => e.by).filter((x): x is string => isPerson(x) && x !== "Śrīla Gurudeva"))].sort((a, b) => bare(a).localeCompare(bare(b)));
  const nameHref = (n: string) => `${roomOf(glo.some((e) => e.by === n) ? "glorifications" : "vyasa-puja").href}?by=${encodeURIComponent(n)}`;
  return (
    <div className="bg-white">
      <Rooms at={null} />
      <div className={BAND}>
        <div className={`${W} pb-12 pt-9 sm:pt-11`}>
          <h1 className="text-[27px] leading-tight text-ink sm:text-[34px]">Pastimes &amp; Glorifications</h1>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-2">Those who knew Śrīla Gurudeva remember his words, his moods and his pastimes, and glorify him.</p>
          <SearchAll entries={entries}>
            <div className="mt-8 grid gap-4 lg:grid-cols-[1.18fr_1fr]">
              <Link href={roomOf("vyasa-puja").href} className="group relative flex min-h-[440px] flex-col justify-end overflow-hidden rounded-2xl bg-[#4c1b00] text-white sm:min-h-[340px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/photos/gallery/large/182.webp" alt="Śrīla Gurudeva in flower garlands at his Vyāsa-pūjā" className="absolute inset-x-0 top-0 h-[252px] w-full object-cover object-[50%_18%] transition duration-700 group-hover:scale-[1.02] sm:left-auto sm:right-0 sm:h-full sm:w-[74%] sm:object-[62%_0%]" />
                <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_180px,#4c1b00_250px)] sm:bg-[linear-gradient(to_right,#4c1b00_27%,rgba(76,27,0,.86)_42%,rgba(76,27,0,.12)_68%,transparent)]" />
                <span className="relative p-6 sm:max-w-[330px] sm:p-8">
                  <span className="block text-[27px] font-semibold leading-tight tracking-[-0.02em] sm:text-[30px]">Vyāsa-pūjā</span>
                  <span className="jt mt-2.5 block text-[14.5px] leading-relaxed text-white/85">Letters, offerings, poems and articles written to him, and films of the festivals, year by year.</span>
                  <span className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium text-[#6b2a00] transition group-hover:bg-[#fbecd0]">Open Vyāsa-pūjā<ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></span>
                </span>
              </Link>
              <div className="grid gap-4">{([["pastimes", "/photos/gallery/small/91.webp", "50% 30%"], ["memories", "/photos/gallery/small/162.webp", "50% 25%"], ["glorifications", "/photos/gallery/small/82.webp", "50% 15%"]] as const).map(([k, img, pos]) => { const r = roomOf(k); return (
                <Link key={k} href={r.href} className="group flex items-center gap-5 rounded-2xl border border-[#eadcc0] bg-white p-3 pr-5 transition hover:border-[#c9a77d] hover:shadow-[0_18px_36px_-28px_rgba(60,25,5,.55)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="h-[78px] w-[104px] shrink-0 rounded-xl object-cover" style={{ objectPosition: pos }} />
                  <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold tracking-[-0.01em] text-ink group-hover:text-saffron">{r.title}</span><span className="mt-0.5 block text-[13.5px] leading-snug text-ink-2">{r.line}</span></span>
                  <ArrowRight size={18} className="shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-saffron" />
                </Link>); })}</div>
            </div>
          </SearchAll>
        </div>
      </div>

      <main className={`${W} space-y-16 pb-20 pt-14`}>
        <section>
          <Head title="Vyāsa-pūjā" text="His own words on this day, and what his devotees wrote to him for it." href={roomOf("vyasa-puja").href} more="Open Vyāsa-pūjā" />
          <div className="grid gap-x-5 gap-y-5 sm:gap-y-7 sm:grid-cols-2 lg:grid-cols-4">{[...vp.filter((e) => e.kind === "own")].sort((a, b) => (a.year || 9999) - (b.year || 9999)).slice(0, 4).map((e) => <OwnWord key={e.id} e={e} />)}</div>
          <div className="mt-9 grid gap-x-10 border-t border-line sm:grid-cols-2 lg:grid-cols-3">{pick(vp.filter((e) => e.kind === "offering" || e.kind === "poem"), 6).map((e) => <Written key={e.id} e={e} dated />)}</div>
        </section>
        <section>
          <Head title="Pastimes" text={roomOf("pastimes").text} href={roomOf("pastimes").href} more="All pastimes" />
          <div className="grid gap-x-5 gap-y-5 sm:gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{pastimes.filter((e) => isFilm(e) && e.lang === "English").slice(0, 3).map((e) => <FilmCard key={e.id} e={e} />)}</div>
          <div className="mt-9 grid gap-x-10 border-t border-line sm:grid-cols-2">{pastimes.filter((e) => e.kind === "account").slice(0, 4).map((e) => <Written key={e.id} e={e} />)}</div>
        </section>
        <section>
          <Head title="Memories" text={roomOf("memories").text} href={roomOf("memories").href} more="All memories" />
          <div className="grid gap-4 md:grid-cols-3">{memories.filter((e) => e.text).slice(0, 3).map((e) => <Quote key={e.id} e={e} />)}</div>
        </section>
        <section>
          <Head title="Glorifications" text={roomOf("glorifications").text} href={roomOf("glorifications").href} more="All glorifications" />
          <div className="grid gap-x-5 gap-y-5 sm:gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{pick(glo.filter((e) => isFilm(e) && e.by), 3).map((e) => <FilmCard key={e.id} e={e} />)}</div>
          {names.length > 0 && <div className="mt-10 border-t border-line pt-6"><h3 className="text-[14px] font-semibold text-ink">Choose who you wish to hear</h3>
            <ul className="mt-4 columns-1 gap-x-10 min-[480px]:columns-2 md:columns-3 lg:columns-4">{names.map((n) => <li key={n} className="break-inside-avoid"><Link prefetch={false} href={nameHref(n)} className="block py-1.5 text-[14px] text-ink-2 transition hover:text-saffron">{n}</Link></li>)}</ul></div>}
        </section>
        <section className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#fbf7ef] p-7 sm:flex-row sm:items-center sm:p-9">
          <div><h2 className="text-[20px] text-ink">Do you remember him?</h2><p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-ink-2">A memory, a pastime you heard, or an offering for his Vyāsa-pūjā: send it. It is read first, and then placed here with your name.</p></div>
          <div className="flex flex-wrap gap-2.5"><Link href={`${roomOf("memories").href}#send`} className="inline-flex h-11 items-center rounded-full border border-[#dcc79c] bg-white px-5 text-[14px] font-medium text-ink transition hover:border-[#853500]">Send a memory</Link><Link href={`${roomOf("vyasa-puja").href}#send`} className="inline-flex h-11 items-center rounded-full bg-[#853500] px-5 text-[14px] font-medium text-white transition hover:bg-[#6b2a00]">Send an offering</Link></div>
        </section>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ one room */

function Send({ kind, title, text }: { kind: "offering" | "memory"; title: string; text: string }) {
  return (
    <section id="send" className="scroll-mt-24 rounded-3xl bg-[#fbf3e6] p-5 sm:p-9">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.35fr]"><div className="lg:pt-3"><h2 className="text-[23px] leading-tight text-ink">{title}</h2><p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-ink-2">{text}</p></div><div className="relative"><OfferForm kind={kind} /></div></div>
    </section>
  );
}

export async function Room({ room }: { room: RoomKey }) {
  const { entries, photos } = await tribute(); const xs = entries.filter((e) => e.room === room); const r = roomOf(room);
  if (room === "vyasa-puja") return <VyasaPuja xs={xs} photos={photos} />;
  return (
    <div className="bg-white">
      <Rooms at={room} />
      <div className={BAND}><div className={`${W} py-9 sm:py-11`}><h1 className="text-[27px] leading-tight text-ink sm:text-[34px]">{r.title}</h1><p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-2">{r.text}</p></div></div>
      <main className={`${W} pb-20 pt-4`}>
        <Library room={room} entries={xs} />
        {room === "glorifications" && <p className="mt-10 rounded-xl bg-[#fbf7ef] px-5 py-4 text-[13px] leading-relaxed text-ink-2">Letters and articles with a slanted arrow open where they were first published. The films belong to their channels.</p>}
        {room === "pastimes" && <Credit what="The accounts of his life and of his last days are" className="mt-14" />}
        {room !== "pastimes" && <div className="mt-16"><Send kind={room === "memories" ? "memory" : "offering"} title={room === "memories" ? "Share your memory of him" : "Send your glorification"} text="Write it as you would tell it. It will be read first, and then placed here with your name. Photographs and recordings can be sent through the Contact page." /></div>}
      </main>
    </div>
  );
}

function VyasaPuja({ xs, photos }: { xs: Entry[]; photos: Parameters<typeof Gallery>[0]["images"] }) {
  const own = xs.filter((e) => e.kind === "own"), all = xs.filter((e) => e.kind !== "own"); const r = roomOf("vyasa-puja");
  const side = [182, 82].map((n) => ({ url: `/photos/gallery/large/${n}.webp`, caption: photos.find((p) => p.url.includes(`/${n}.webp`))?.caption }));
  return (
    <div className="bg-white">
      <Rooms at="vyasa-puja" />
      <div className={BAND}>
        <div className={`${W} grid items-center gap-8 py-9 md:grid-cols-[minmax(0,1fr)_auto] md:gap-14 md:py-10`}>
          <div>
            <h1 className="text-[32px] leading-tight text-ink sm:text-[42px]">Vyāsa-pūjā</h1>
            <p className="mt-4 max-w-[560px] text-[15.5px] leading-[1.7] text-ink-2">{r.text}</p>
            <div className="mt-7 flex flex-wrap gap-2.5"><a href="#offerings" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#853500] px-5 text-[14px] font-medium text-white transition hover:bg-[#6b2a00]">Read the offerings</a><a href="#send" className="inline-flex h-11 items-center rounded-full border border-[#dcc79c] bg-white px-5 text-[14px] font-medium text-ink transition hover:border-[#853500]">Send your offering</a></div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="order-first flex justify-center gap-3 md:order-none">
            <div className="hidden w-[262px] flex-col gap-3 lg:flex">{side.map((i) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={i.url} src={i.url} alt={i.caption || "Śrīla Gurudeva on his Vyāsa-pūjā day"} className="min-h-0 w-full flex-1 rounded-2xl object-cover object-[50%_20%]" />)}</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/gallery/large/191.webp" width={962} height={1489} alt="Śrīla Gurudeva seated amid lotus garlands on his Vyāsa-pūjā day in Bhubaneswar" className="h-[330px] w-auto rounded-2xl md:h-[372px]" />
          </div>
        </div>
      </div>
      <main className={`${W} space-y-16 pb-20 pt-12`}>
        {own.length > 0 && <section id="his-words" className="scroll-mt-24"><Head title="His own words on Vyāsa-pūjā" text="What Śrīla Gurudeva himself said about this day and about the service of Śrī Guru." /><div className={`grid gap-x-5 gap-y-5 sm:gap-y-7 sm:grid-cols-2 ${own.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>{[...own].sort((a, b) => (a.year || 9999) - (b.year || 9999)).map((e) => <OwnWord key={e.id} e={e} />)}</div></section>}
        <section id="offerings" className="scroll-mt-24"><Head title="A garland of years" text="Every flower is one Vyāsa-pūjā. Choose a year to read and see what was offered to him then." /><Library room="vyasa-puja" entries={all} />
          <p className="mt-8 rounded-xl bg-[#fbf7ef] px-5 py-4 text-[13px] leading-relaxed text-ink-2">The written offerings of 1995 and 2012 to 2014 are read at <a href="https://gourgovindaswami.com" target="_blank" rel="noreferrer" className="font-medium text-saffron hover:underline">gourgovindaswami.com</a>, where they were first published. The films belong to their channels.</p></section>
        {photos.length > 0 && <section id="photographs" className="scroll-mt-24"><Head title="Photographs of the day" href="/gurudeva/gallery/vyasa-puja" more="Open the album" /><Gallery images={photos} masonry about={{ title: "Vyāsa-pūjā" }} /></section>}
        <Send kind="offering" title="Send your offering" text="Write to Śrīla Gurudeva for his Vyāsa-pūjā, or send an offering you wrote in an earlier year and tell us the year. It will be read first, and then placed in the garland with your name." />
      </main>
    </div>
  );
}
function OwnWord({ e }: { e: Entry }) {
  const title = e.title.replace(/\s*-\s*(January|February|March|April|May|June|July|August|September|October|November|December).*$/i, "").replace(/vy[aā]sa\s*-?\s*p[uū]j[aā]/gi, "Vyāsa-pūjā").replace(/\s+-\s+/g, ": ").replace(/\bSri Guru\b/g, "Śrī Guru").replace(/lecture\s*:/i, "lecture:");
  const when = e.when || /((?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4})/.exec(e.title)?.[1]?.replace(/^(\w+) 0?(\d+), (\d+)$/, "$2 $1 $3");
  return (
    <Go e={e} className="group flex min-w-0 items-center gap-3.5 sm:block">
      <span className="relative block aspect-video w-[138px] shrink-0 overflow-hidden rounded-xl bg-[#6b2a00] sm:w-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {e.img ? <img src={e.img} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" /> : <span className="flex h-full items-center justify-center bg-[radial-gradient(80%_90%_at_50%_30%,#a5501a,#6b2a00)] text-[#f5d9a6]"><Lotus size={54} strokeWidth={0.9} className="size-9 sm:size-[54px]" /></span>}
        <span className="absolute bottom-1.5 left-1.5 flex size-7 sm:bottom-2.5 sm:left-2.5 sm:size-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition group-hover:bg-[#853500]">{e.img ? <Play size={15} fill="currentColor" className="ml-0.5" /> : <BookOpen size={15} />}</span>
      </span>
      <span className="min-w-0 flex-1"><span className="block text-[14.5px] sm:mt-2.5 font-medium leading-snug text-ink group-hover:text-saffron">{title}</span>
      <span className="mt-1 block text-[12.5px] text-ink-3">{[when, /bhubaneswar/i.test(e.title) || e.place ? "Bhubaneswar" : null, e.out ? "To read" : null].filter(Boolean).join(" · ")}</span></span>
    </Go>
  );
}
