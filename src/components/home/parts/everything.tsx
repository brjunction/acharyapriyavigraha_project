/* Home page: the nine parts of the archive. Each card carries a small picture of what is inside it. */
import Link from "next/link";
import { Play } from "lucide-react";
import { VMask } from "@/components/motifs";
import { pic } from "@/lib/pic";
import { FOCUS, SERIF, Title, W } from "./ui";
import s from "./parts.module.css";

const BARS = [22, 40, 30, 58, 44, 74, 52, 88, 62, 78, 46, 66, 36, 54, 26, 38];
type Counts = { lectures: number; kirtans: number; videos: number; books: number; subjects: number; quotes: number };
const say = (n: number, word: string, rest: string, none: string) => (n ? `${n.toLocaleString("en-IN")} ${word}${rest}` : none);

export function EverythingHome({ n, covers }: { n: Counts; covers: string[] }) {
  const CARDS: [string, string, string, React.ReactNode][] = [
    ["/teachings/audio", "Audio lectures", say(n.lectures, "recordings", ", by year, place and scripture", "By year, place and scripture"), <span key="a" className={s.vWave}>{BARS.map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${-((i * 37) % 23) / 10}s` }} />)}</span>],
    ["/teachings/kirtans", "Kīrtanas & bhajanas", say(n.kirtans, "songs", " in his own voice", "Songs in his own voice"), <Karatalas key="k" />],
    ["/teachings/videos", "Videos", say(n.videos, "films", ", sorted for you", "Every film, sorted for you"), <span key="v" className={s.vFilm}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/photos/gallery/small/222.webp" alt="" loading="lazy" /><i><Play size={13} fill="currentColor" strokeWidth={0} /></i></span>],
    ["/teachings/books", "Books", say(n.books, "books", " to read here", "To read here, cover to cover"), <span key="b" className={s.vBooks}>{covers.slice(0, 3).map((c) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={c} src={pic(c, 160)} alt="" loading="lazy" />)}</span>],
    ["/teachings/articles", "Articles", "Essays by many authors", <span key="r" className={s.vSheet}><b /><i /><i /><i /><i /></span>],
    ["/teachings/magazines", "Magazines", "Kṛṣṇa Kathāmṛta Bindu, issue by issue", <span key="m" className={s.vMag}>{["19010b83", "638f8883"].map((x) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={x} src={`/issues/${x}/t1.webp`} alt="" loading="lazy" />)}</span>],
    ["/teachings/quotes", "Compilations", "Quotes, instructions, verses and stories", <span key="q" className={s.vQuote} style={SERIF}>“</span>],
    ["/tattva", "Tattva", say(n.subjects, "subjects", ", each with all he said on it", "Every subject, with all he said on it"), <Tree key="t" />],
    ["/gurudeva/diaries", "His Diary", "His prayers to Śrī Gopāl Jiu, page by page", <span key="d" className={s.vDiary}><b /><i /><i /><i /><i /></span>],
  ];
  return (
    <section aria-labelledby="everything-title" className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#f8d7a4_0%,#f3b363_55%,#e8913c_100%)] py-14 sm:py-20">
      <div aria-hidden className="tv-aurora-light absolute inset-0 -z-10" />
      <VMask name="paisley-red" repeat="repeat" size="380px" className="pointer-events-none absolute inset-0 -z-10 text-[#853500] opacity-[0.05]" />
      <div className={W}>
        <Title className="reveal text-center"><span id="everything-title">Everything, in one place</span></Title>
        <div className={`reveal ${s.sheet} mt-8 sm:mt-10`}>
          {CARDS.map(([h, t, d, v]) => (
            <Link key={h} href={h} className={`${s.cell} ${FOCUS}`}>
              <span className="min-w-0"><span className="block text-[14px] font-semibold tracking-[-0.01em] text-[#1f1712] sm:text-[17px]">{t}</span><span className="mt-1 block text-balance text-[12px] leading-snug text-[#5d4a3b] sm:text-[13.5px]">{d}</span></span>
              <span aria-hidden className={s.vig}>{v}</span>
            </Link>))}
        </div>
      </div>
    </section>
  );
}

/** The small hand cymbals of kīrtana. */
const Karatalas = () => (
  <svg viewBox="0 0 96 72" className={s.vKar} fill="none"><defs><radialGradient id="kar" cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#ffeeb8" /><stop offset=".5" stopColor="#e2a43c" /><stop offset="1" stopColor="#9c5a0c" /></radialGradient></defs>
    <path d="M31 30C36 2 60 2 65 30" stroke="#8a1c0f" strokeWidth="2.2" strokeLinecap="round" />
    {[[30, "l"], [66, "r"]].map(([x, k]) => <g key={k} className={k === "l" ? s.karL : s.karR}><circle cx={x} cy="44" r="22" fill="url(#kar)" /><circle cx={x} cy="44" r="17" stroke="#7a4305" strokeOpacity=".35" /><circle cx={x} cy="44" r="8.500" fill="#f6cf74" stroke="#7a4305" strokeOpacity=".4" /><circle cx={x} cy="44" r="1.800" fill="#7a2a08" /></g>)}
  </svg>
);
const Tree = () => (
  <svg viewBox="0 0 96 72" className={s.vTree} fill="none" stroke="#c2621d" strokeWidth="1.5" strokeLinecap="round">
    <path pathLength={1} d="M12 36H34M34 36C46 36 42 12 56 12H78M34 36H78M34 36C46 36 42 60 56 60H78" />
    <circle cx="12" cy="36" r="7" fill="#853500" stroke="none" />{[12, 36, 60].map((y) => <circle key={y} cx="83" cy={y} r="5" fill="#fff" stroke="#c2621d" />)}
  </svg>
);
