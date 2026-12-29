import Link from "next/link";
import { ArrowDown, ArrowRight, BookOpen, Headphones, Images, MapPin, Music, Play, Quote } from "lucide-react";
import { sql, hasDb } from "@/lib/db";
import { listItems, sectionsOf } from "@/lib/archive/server";
import { coverOf, thumb, whenOf, youtubeThumb, type Img } from "@/lib/archive/config";
import { LETTER } from "@/lib/prabhupada";
import { diaryIndex } from "@/lib/content/diary-public";
import { filmsAbout } from "@/lib/content/films";
import { Face } from "@/components/archive/views";
import { Guide } from "./guide";
import { Facade } from "./facade";
import { Relic } from "./relic";
import { Room } from "./room";
import { Stage } from "./stage";

const n = (x: number, one: string, many: string) => (x ? `${x.toLocaleString()} ${x === 1 ? one : many}` : "");
const Door = ({ href, children, dark }: { href: string; children: React.ReactNode; dark?: boolean }) => <Link href={href} className={`group inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-[13.5px] font-medium transition ${dark ? "bg-[#ffe9c6] text-[#4a1a06] hover:bg-white" : "bg-[#5c2407] text-[#fff4df] hover:bg-[#7a3209]"}`}>{children}<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link>;

async function numbers() {
  const z = { lectures: 0, kirtans: 0, videos: 0, books: [] as { slug: string; title: string; cover_url: string | null }[], talks: [] as { title: string; href: string; when: string; place: string | null }[] };
  if (!hasDb()) return z;
  try {
    const [c, b, t] = await Promise.all([
      sql`select (select count(*)::int from audios where status = 'published' and kind = 'lecture') l, (select count(*)::int from audios where status = 'published' and kind <> 'lecture') k, (select count(*)::int from videos where status = 'published') v`,
      sql`select slug, title, cover_url from books where status = 'published' and library = 'main' and cover_url is not null order by position, title limit 4`,
      sql`select title, code, slug, place, to_char(date, 'FMDD FMMonth YYYY') as d from audios where status = 'published' and kind = 'lecture' and audio_url is not null and date <= '1996-02-09' and title !~ '&|[A-Z][A-Z]' and title !~* 'part [2-9]' and title ~ ' ' order by date desc limit 4`,
    ]) as any[][];
    return { lectures: c[0].l, kirtans: c[0].k, videos: c[0].v, books: b as typeof z.books, talks: t.map((x) => ({ title: x.title, href: x.code ? `/audios/${x.code}` : `/teachings/audio/${x.slug}`, when: x.d || "", place: x.place })) };
  } catch { return z; }
}

/** Smṛti Bhavan: the house of remembrance of Śrīla Gurudeva. A drawn front, the plan of the house, and seven rooms you
    walk through; everything in them comes from the archive, so what is added in the Studio takes its place here. */
export async function SmritiBhavan() {
  const [things, thingSecs, albums, memories, offerings, centres, places, disciples, letters, diary, num, films] = await Promise.all([
    listItems("belongings"), sectionsOf("belongings"), listItems("gallery"), listItems("memories"), listItems("glorifications"), listItems("centres"), listItems("places"), listItems("disciples"), listItems("letters"), diaryIndex(), numbers(), filmsAbout("pastimes", 1),
  ]);
  const photos: (Img & { href: string; album: string })[] = albums.flatMap((a) => a.images.map((i) => ({ ...i, href: `/gurudeva/gallery/${a.slug}`, album: a.title })));
  // five photographs from different albums, so the hall is not five of one kind; an album's cover comes first
  const HALL = ["portraits", "early-years", "hari-katha", "serving-prabhupada", "vyasa-puja"];
  const firsts = HALL.flatMap((s) => { const a = albums.find((x) => x.slug === s); const own = photos.filter((p) => p.href.endsWith(`/${s}`)); const one = own.find((p) => p.url === a?.cover) || own[0]; return one ? [one] : []; });
  const wall = [...firsts, ...photos.filter((p) => !firsts.includes(p))].slice(0, 5); const said = memories.filter((m) => m.summary).slice(0, 3);
  const order = thingSecs.map((x) => x.key); const shelf = [...things].sort((a, b) => order.indexOf(a.section || "") - order.indexOf(b.section || "")).slice(0, 12);
  const letter = letters.find((l) => l.slug.includes("1976")) || letters[0];
  const otherPlaces = places.filter((p) => !centres.some((c) => c.slug === p.slug));
  const rooms: [string, string, string, string][] = [
    ["portraits", "Portrait hall", n(photos.length, "photograph", "photographs"), "sm:col-span-4"],
    ["belongings", "His belongings", n(things.length, "article", "articles"), "sm:col-span-4"],
    ["writing", "Writing room", "Diary, letters, books", "sm:col-span-4"],
    ["listening", "Listening hall", n(num.lectures + num.kirtans, "recording", "recordings"), "sm:col-span-3"],
    ["samadhi", "Samādhi", "9 February 1996", "sm:col-span-6"],
    ["remembrance", "Hall of remembrance", n(memories.length + offerings.length, "memory", "memories and offerings"), "sm:col-span-3"],
    ["places", "Courtyard of his places", n(centres.length + otherPlaces.length, "place", "places"), "sm:col-span-12"],
  ];
  const walk = ORDER.map((id) => ({ id, title: rooms.find((x) => x[0] === id)![1] }));
  return (
    <div className="bg-[#fffaf0]">
      {/* ------------------------------------------------------------ the front */}
      <Stage className="sb-sky relative h-[min(780px,calc(100svh-52px))] min-h-[560px] overflow-hidden sm:h-[min(860px,calc(100svh-58px))] sm:min-h-[600px]">
        <div className="absolute inset-x-0 bottom-0 top-[128px] sm:top-[92px]"><Facade portrait="/photos/gurudeva-garland.webp" /></div>
        <div className="relative z-10 mx-auto max-w-[1240px] px-5 pt-8 text-center sm:px-10 sm:pt-12 lg:text-left">
          <h1 className="text-[36px] leading-[1.05] text-[#4a1a06] sm:text-[52px]">Smṛti Bhavan</h1>
          <p className="mx-auto mt-2.5 text-[14.5px] sm:mt-3 leading-relaxed text-[#5f3214] sm:max-w-[21rem] sm:text-[16.5px] lg:mx-0">The house of remembrance of Śrīla Gurudeva</p>
        </div>
        <a href="#plan" className="absolute bottom-6 left-1/2 z-10 inline-flex h-11 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#4a1a06] px-6 text-[14px] font-medium text-[#fff4df] shadow-[0_14px_30px_-12px_rgba(40,10,0,.8)] transition hover:bg-[#6a2a0c]">Enter the house<ArrowDown size={16} /></a>
      </Stage>

      {/* ------------------------------------------------------------ the plan */}
      <section id="plan" className="scroll-mt-16 px-5 py-16 sm:px-10 sm:py-24"><div className="mx-auto max-w-[1080px]">
        <h2 className="text-[24px] text-ink sm:text-[29px]">The plan of the house</h2>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink-2">Choose a room, or walk on and see them one after another.</p>
        <nav aria-label="Rooms" className="sbp mt-8 grid grid-cols-2 gap-[7px] sm:grid-cols-12">{rooms.map(([id, t, d, span], i) => (
          <a key={id} href={`#${id}`} className={`group flex min-h-[104px] flex-col justify-between p-4 sm:min-h-[132px] sm:p-5 ${span} ${id === "places" ? "col-span-2 max-sm:order-2" : ""} ${id === "samadhi" ? "max-sm:order-1" : ""}`}>
            <span className="text-[12px] tabular-nums text-[#9a5a22]">{ORDER.indexOf(id) + 1}</span>
            <span><span className="block text-[15px] font-medium leading-snug text-ink sm:text-[17px]">{t}</span>{d && <span className="mt-0.5 block text-[12.5px] text-ink-3">{d}</span>}</span>
          </a>))}</nav>
        <div aria-hidden className="mx-auto -mt-[7px] h-[7px] w-[92px] bg-[#fffaf0]" /><p aria-hidden className="mt-2 text-center text-[12px] text-ink-3">Entrance</p>
      </div></section>

      {/* ------------------------------------------------------------ 1. portraits */}
      <Room id="portraits" tone="ivory" n={1} title="Portrait hall" text="Photographs of Śrīla Gurudeva, with place, year and occasion." action={<Door href="/gurudeva/gallery">All photographs</Door>}>
        {wall.length ? <div className="grid grid-cols-2 items-end gap-x-6 gap-y-14 pt-6 sm:grid-cols-3 sm:gap-x-10 lg:grid-cols-5 lg:gap-x-9">{wall.map((p, i) => (
          <Link key={p.url} href={p.href} className={`sbf block transition duration-500 hover:-translate-y-1 ${i === 0 ? "max-lg:col-span-2 max-lg:mx-auto max-lg:w-[62%] sm:max-lg:col-span-1 sm:max-lg:w-full" : ""} ${i === 2 ? "lg:-mx-3" : ""} ${i > 3 ? "" : ""}`}><span>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(p.url)!} alt={p.caption || `Śrīla Gurudeva, ${p.album}`} loading="lazy" className="aspect-[4/5] w-full object-cover object-[50%_18%]" /></span></Link>))}</div>
          : <p className="flex items-center gap-3 text-[15px] text-ink-2"><Images size={18} />The photographs are being hung.</p>}
      </Room>

      {/* ------------------------------------------------------------ 2. belongings */}
      <Room id="belongings" tone="clay" n={2} title="His belongings" text="Things Śrīla Gurudeva used. These are examples; the photograph and story of each will take its place here." action={<Door dark href="/gurudeva/personal-belongings">{`All ${things.length} articles`}</Door>}>
        <div className="grid grid-cols-2 gap-x-7 gap-y-10 px-1.5 sm:grid-cols-4 sm:gap-x-9 lg:grid-cols-6 lg:gap-x-10 lg:gap-y-12">{shelf.map((t, k) => { const pic = coverOf(t); return (
          <Link key={t.id} href={`/gurudeva/personal-belongings/${t.slug}`} className={`group block outline-none ${k > 5 ? "max-sm:hidden" : ""}`}>
            <span className="sbn block">{pic ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={pic} alt={t.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : <Relic title={t.title} className="sbn-thing w-[58%] text-[#ffe2ae]" />}</span>
            <span className="mt-4 block text-center text-[14px] font-medium leading-snug text-[#fff4df] group-hover:underline sm:text-[14.5px]">{t.title}</span>{t.subtitle && <span className="mt-0.5 block text-center text-[12.5px] leading-snug text-[#f3dcbd]/80">{t.subtitle}</span>}
          </Link>); })}</div>
      </Room>

      {/* ------------------------------------------------------------ 3. writing */}
      <Room id="writing" tone="ivory" n={3} title="Writing room" text="His diary to Śrī Gopāl Jiu, a letter from Śrīla Prabhupāda, and his books.">
        <div className="sbd grid gap-12 px-7 pb-12 pt-10 sm:px-12 lg:grid-cols-[220px_minmax(0,1fr)_250px] lg:gap-14">
          <Link href="/gurudeva/diaries" className="group mx-auto block w-[210px] outline-none lg:w-full">
            <span className="sb-book relative block bg-[#5a1f0a] p-3.5 pl-7"><span className="block border border-[#f0c88a]/50 p-2.5 text-center">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/photos/gallery/large/218.webp" alt="Śrī Gopāl Jiu" loading="lazy" className="aspect-[4/5] w-full object-cover" /><span className="block py-3 text-[16px] font-medium leading-tight text-[#ffe9c6]">Devotional Diary</span></span></span>
            <span className="mt-7 block text-center text-[14px] text-[#ffe9c6] group-hover:underline">Open the diary{diary.length ? ` · ${n(diary.length, "page", "pages")}` : ""}</span>
          </Link>
          <Link href={letter ? `/gurudeva/letters/${letter.slug}` : "/gurudeva/letters"} className="group block self-center outline-none">
            <span className="block rotate-[-1.2deg] bg-[linear-gradient(180deg,#fffdf6,#f8ecd4)] px-6 py-7 text-[14px] leading-[1.75] text-[#3b2413] shadow-[0_18px_26px_-12px_rgba(30,8,0,.65)] transition duration-500 group-hover:rotate-0 sm:px-8"><span className="block text-[12.5px] text-[#8a6a48]">12 February 1976</span><span className="mt-3 block">{LETTER.salutation}</span>{LETTER.paras.slice(0, 2).map((x) => <span key={x} className="mt-2 block">{x.replace(/[«»]/g, "")}</span>)}</span>
            <span className="mt-5 block text-center text-[14px] text-[#ffe9c6] group-hover:underline">Read Śrīla Prabhupāda’s letter</span>
          </Link>
          <div className="self-center"><div className="grid grid-cols-4 gap-3 sm:gap-4 lg:grid-cols-2 lg:gap-4">{num.books.map((b) => <Link key={b.slug} href={`/books/${b.slug}`} title={b.title} className="block overflow-hidden rounded-[2px] shadow-[0_14px_22px_-10px_rgba(30,8,0,.8)] transition duration-300 hover:-translate-y-1">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={b.cover_url!} alt={b.title} loading="lazy" className="aspect-[3/4] w-full object-cover" /></Link>)}</div>
            <Link href="/teachings/books" className="mt-6 flex items-center justify-center gap-2 text-[14px] text-[#ffe9c6] hover:underline"><BookOpen size={15} />His books</Link></div>
        </div>
      </Room>

      {/* ------------------------------------------------------------ 4. listening */}
      <Room id="listening" tone="night" n={4} title="Listening hall" text="Sit, and hear him.">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-16">
          <div className="space-y-3">{([["/teachings/audio", Headphones, "Hari-kathā", n(num.lectures, "lecture", "lectures")], ["/teachings/kirtans", Music, "Kīrtanas and bhajanas", n(num.kirtans, "recording", "recordings")], ["/teachings/videos", Play, "Films", n(num.videos, "video", "videos")]] as const).map(([h, I, t, d]) => (
            <Link key={h} href={h} className="group flex items-center gap-4 rounded-xl bg-white/[0.055] p-4 ring-1 ring-[#f0c88a]/20 transition hover:bg-white/[0.1]"><span className="flex size-12 items-center justify-center rounded-full bg-[#f0c88a]/15 text-[#ffd894]"><I size={20} strokeWidth={1.7} /></span><span className="flex-1"><span className="block text-[16px] font-medium text-[#fff4df]">{t}</span><span className="block text-[13px] text-[#f3dcbd]/70">{d}</span></span><ArrowRight size={16} className="text-[#f0c88a] transition group-hover:translate-x-1" /></Link>))}</div>
          {num.talks.length > 0 && <div><h3 className="mb-2 text-[15px] font-medium !text-[#ffe3bb]">From his last recorded classes</h3><ul className="divide-y divide-[#f0c88a]/18 border-y border-[#f0c88a]/18">{num.talks.map((t) => <li key={t.href}><Link href={t.href} className="group flex items-center gap-4 py-4"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f0c88a] text-[#2a1006]"><Play size={14} fill="currentColor" className="ml-0.5" /></span><span className="min-w-0"><span className="line-clamp-1 block text-[15px] text-[#fff4df] group-hover:underline">{t.title}</span><span className="block text-[12.5px] text-[#f3dcbd]/65">{[t.when, t.place].filter(Boolean).join(" · ")}</span></span></Link></li>)}</ul></div>}
        </div>
      </Room>

      {/* ------------------------------------------------------------ 5. remembrance */}
      <Room id="remembrance" tone="ivory" n={5} title="Hall of remembrance" text="Those who knew him remember him." action={<Door href="/gurudeva/pastimes-and-glorifications">Pastimes and glorifications</Door>}>
        <div className="grid gap-6 lg:grid-cols-3">{said.map((m) => { const still = m.cover || youtubeThumb(m.media); return (
          <Link key={m.id} href={`/gurudeva/memories/${m.slug}`} className="group flex flex-col rounded-md bg-[linear-gradient(180deg,#fffefb,#fdf5e6)] p-7 shadow-[0_0_0_1px_rgba(150,95,40,.22),0_26px_36px_-24px_rgba(70,25,0,.6),inset_0_1px_0_#fff] transition duration-500 hover:-translate-y-1">
            <Quote size={20} className="text-[#c98a3c]" fill="currentColor" strokeWidth={0} /><span className="mt-4 line-clamp-[8] block flex-1 text-[15.5px] leading-[1.7] text-ink">{m.summary}</span>
            <span className="mt-6 flex items-center gap-3"><Face src={still} name={m.person || ""} className="size-11 rounded-full text-[13px]" /><span className="min-w-0 text-[13px] leading-snug"><span className="block font-medium text-ink group-hover:underline">{m.person}</span><span className="block text-ink-3">{m.person_role}</span></span></span>
          </Link>); })}</div>
        <div className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">{([["/gurudeva/memories", "Memories", n(memories.length, "entry", "entries")], ["/gurudeva/pastimes-and-glorifications?films=pastimes", "Pastimes on film", n(films.total, "film", "films")], ["/gurudeva/glorifications", "Glorifications", n(offerings.length, "offering", "offerings")], ["/gurudeva/disciples", "His disciples", n(disciples.length, "name", "names")]] as const).map(([h, t, d]) => <Link key={h} href={h} className="group flex items-center justify-between border-t border-[#d9bd92] py-4"><span><span className="block text-[15.5px] font-medium text-ink group-hover:text-saffron">{t}</span><span className="block text-[12.5px] text-ink-3">{d}</span></span><ArrowRight size={15} className="text-[#9a5a22] transition group-hover:translate-x-1" /></Link>)}</div>
      </Room>

      {/* ------------------------------------------------------------ 6. places */}
      <Room id="places" tone="garden" n={6} title="Courtyard of his places" text="Where he was born, lived and served." action={<Door href="/gurudeva/places-of-remembrance">Places of remembrance</Door>}>
        <ul className="grid gap-x-12 sm:grid-cols-2">{[...centres.map((c) => ({ c, href: `/gurudeva/${c.slug}` })), ...otherPlaces.map((c) => ({ c, href: `/gurudeva/places-of-remembrance/${c.slug}` }))].map(({ c, href }) => (
          <li key={href}><Link href={href} className="group flex h-full items-start gap-5 border-t border-[#d7bd8c] py-5"><span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-[#5c2407] text-[#ffe9c6] shadow-[0_8px_14px_-6px_rgba(60,20,0,.7)]"><MapPin size={17} strokeWidth={1.8} /></span><span className="min-w-0 flex-1"><span className="block text-[16.5px] font-medium leading-snug text-ink group-hover:text-saffron">{c.title}</span><span className="mt-1 line-clamp-2 block text-[13.5px] sm:line-clamp-1 leading-relaxed text-ink-2">{c.summary || c.subtitle || "Its story and photographs are being gathered."}</span></span><ArrowRight size={16} className="mt-2.5 text-[#9a5a22] transition group-hover:translate-x-1" /></Link></li>))}</ul>
      </Room>

      {/* ------------------------------------------------------------ 7. samādhi */}
      <Room id="samadhi" tone="night" n={7} title="Samādhi" text="Śrīla Gurudeva left this world at Śrīdhāma Māyāpur on 9 February 1996. His samādhi is at ISKCON Bhubaneswar, where he lived and served.">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="order-2 lg:order-1"><ul className="max-w-xl divide-y divide-[#f0c88a]/18 border-y border-[#f0c88a]/18">{([["/gurudeva/iskcon-bhubaneswar", "ISKCON Bhubaneswar", "The temple he built, and his samādhi"], ["/gurudeva/pastimes-and-glorifications#accounts", "His disappearance pastimes", "Accounts by those who were there"], ["/gurudeva/on-this-day?d=02-09", "9 February in the archive", "What he did, said and wrote on this day"]] as const).map(([h, t, d]) => <li key={h}><Link href={h} className="group flex items-center justify-between gap-4 py-4"><span><span className="block text-[16px] font-medium text-[#fff4df] group-hover:underline">{t}</span><span className="block text-[13px] text-[#f3dcbd]/70">{d}</span></span><ArrowRight size={16} className="text-[#f0c88a] transition group-hover:translate-x-1" /></Link></li>)}</ul></div>
          <div className="order-1 mx-auto w-[230px] sm:w-[280px] lg:order-2 lg:w-full"><span className="sbn block !aspect-[3/4]">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/photos/gurudeva-marigold.webp" alt="Śrī Śrīmad Gour Govinda Swāmī Gurudeva" loading="lazy" className="absolute inset-0 z-[1] h-full w-full object-cover object-top" /><span aria-hidden className="absolute inset-0 z-[2] shadow-[inset_0_18px_40px_rgba(20,4,0,.65),inset_16px_0_26px_-10px_rgba(20,4,0,.6),inset_-16px_0_26px_-10px_rgba(20,4,0,.6)]" /></span></div>
        </div>
      </Room>

      <Guide rooms={walk} />
      <section className="px-5 py-14 sm:px-10"><div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-6 xl:px-0"><p className="max-w-xl text-[15px] leading-relaxed text-ink-2">Do you keep something that belonged to Śrīla Gurudeva, a photograph, or a memory of him? It can have its place in this house.</p><Door href="/about/contact">Write to us</Door></div>
        <div className="mx-auto mt-10 flex max-w-[1180px] flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6 text-[14px]"><Link href="/gurudeva/projects-in-his-relation" className="text-saffron hover:underline">Projects in his relation</Link><Link href="/gurudeva/taptajivanam-projects" className="text-saffron hover:underline">Taptajīvanam projects</Link><Link href="/gurudeva/letters" className="text-saffron hover:underline">Letters</Link><Link href="/gurudeva/radha-gopal-jiu" className="text-saffron hover:underline">Śrī Śrī Rādhā-Gopāl Jiu</Link></div></section>
    </div>
  );
}
const ORDER = ["portraits", "belongings", "writing", "listening", "remembrance", "places", "samadhi"];
