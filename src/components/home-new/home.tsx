/* The proposed home screen, shown at /home-new-design. One family of letters (Gentium), white ground, saffron #853500,
   his photographs large and untouched, and no movement unless something is pointed at or pressed. */
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Headphones, Image as ImageIcon, NotebookPen, Quote, Video } from "lucide-react";
import { SITE } from "@/lib/data";
import { FOUNDER_STEPS } from "@/components/home/home-data";
import { MENU, THREE } from "./content";
import type { HomeData } from "./data";
import { HomeHeader, SearchField } from "./header";
import { TrackList } from "./listen";
import { PrabhupadaWords } from "./words";
import s from "./home.module.css";

const DOORS = [["Audio", "/teachings/audio", Headphones], ["Videos", "/teachings/videos", Video], ["Books", "/teachings/books", BookOpen], ["Quotes", "/teachings/quotes", Quote], ["Diary", "/gurudeva/diaries", NotebookPen], ["Gallery", "/gurudeva/gallery", ImageIcon]] as const;

const More = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href} className={s.more}>{children}<ArrowRight size={18} strokeWidth={1.75} aria-hidden /></Link>;

export function NewHome({ data }: { data: HomeData }) {
  const { counts: c, tracks, books, life } = data;
  const wish = FOUNDER_STEPS.find(([y]) => y === "2019")!;
  const shelves = ([
    ["Audio lectures", "/teachings/audio", c.lectures], ["Videos", "/teachings/videos", c.videos],
    ["Transcriptions", "/teachings/transcriptions", c.transcripts], ["Kīrtanas and bhajanas", "/teachings/kirtans", c.kirtans],
    ["Books", "/teachings/books", c.books], ["Magazine issues", "/teachings/magazines", c.issues],
    ["Subjects", "/tattva", c.topics], ["Diary entries", "/gurudeva/diaries", c.diary],
  ] as const).filter(([, , n]) => n > 0);

  return (
    <div className={s.page}>
      <a href="#main" className={s.skip}>Skip to content</a>
      <HomeHeader />
      <main id="main">
        <nav className={s.doors} aria-label="Collections">
          <ul className={s.wrap}>{DOORS.map(([l, h, I]) => <li key={h}><Link href={h}><I size={20} strokeWidth={1.6} aria-hidden /><span>{l}</span></Link></li>)}</ul>
        </nav>

        <section className={s.hero}>
          <div className={s.heroText}>
            <p className={s.heroLine}>The Authorized Archive of <span>Sri Srimad Gour Govinda Swami</span></p>
            <h1>Life for Those Aggrieved Within This Material World</h1>
            <p className={s.heroIntro}>The words, writings and life of Śrīla Gurudeva, preserved with care for every searching heart.</p>
            <div className={s.actions}>
              <Link href="/teachings/audio" className={s.primary}>Listen to his lectures</Link>
              <Link href="/teachings/books" className={s.secondary}>Read his books</Link>
            </div>
          </div>
          <div className={s.heroPhoto}><Image src="/photos/gurudeva-garland.webp" alt="Śrī Śrīmad Gour Govinda Swāmī Gurudeva, smiling, wearing flower garlands" fill preload sizes="(min-width: 1000px) 50vw, 100vw" /></div>
        </section>

        <section className={`${s.wrap} ${s.sent}`}>
          <div className={s.sentPhoto}><Image src="/photos/prabhupada-garden.webp" alt="Śrī Śrīmad A.C. Bhaktivedanta Swami Prabhupāda seated on the grass" width={1200} height={1060} sizes="(min-width: 1000px) 56vw, 100vw" /></div>
          <div className={s.sentText}>
            <h2>Śrīla Prabhupāda on Śrīla Gurudeva</h2>
            <blockquote className={s.sentBig}>“Kṛṣṇa sent him.”</blockquote>
            <p className={s.source}>Room conversation, Bombay, 5 January 1977</p>
            <blockquote className={s.sentSmall}>“Krishna is with you and there is no need of disappointment.”</blockquote>
            <p className={s.source}>Letter to Śrīla Gurudeva, Māyāpur, 12 February 1976</p>
            <PrabhupadaWords />
          </div>
        </section>

        <section className={s.three}>
          <div className={`${s.wrap} ${s.threeIn}`}>
            <div className={s.threeHead}>
              <h2>There are three things that are very important to me</h2>
              <span role="img" aria-label="Signature of Śrī Śrīmad Gour Govinda Swāmī Gurudeva" className={s.sign} />
              <p>Śrīla Gurudeva, New York, July 1994</p>
            </div>
            <ol>{THREE.map((t) => <li key={t.n}><span aria-hidden>{t.n}</span><p><small>{t.lead}</small><strong>{t.bold}</strong><small>{t.rest}</small></p></li>)}</ol>
          </div>
        </section>

        <section className={`${s.wrap} ${s.listen}`}>
          <div className={s.listenText}>
            <h2>Hear him speak</h2>
            <p className={s.intro}>His lectures in his own voice, many with a transcription to read along.</p>
            {tracks.length > 0 && <TrackList tracks={tracks} />}
            <div className={s.links}><More href="/teachings/audio">All audio lectures</More><More href="/teachings/kirtans">Kīrtanas and bhajanas</More></div>
          </div>
          <div className={s.listenPhoto}><Image src="/photos/gurudeva-marigold.webp" alt="Śrīla Gurudeva seated, wearing a marigold garland" fill sizes="(min-width: 1000px) 38vw, 100vw" /></div>
        </section>

        {books.length > 0 && (
          <section className={s.books}>
            <div className={s.wrap}>
              <div className={s.head}><h2>Books of his teachings</h2><More href="/teachings/books">Open the library</More></div>
              <ul tabIndex={0} aria-label="Books">
                {books.map((b) => (
                  <li key={b.slug}><Link href={`/books/${b.slug}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <span className={s.cover}>{b.cover ? <img src={b.cover} alt="" loading="lazy" decoding="async" /> : <em>{b.title}</em>}</span>
                    <span className={s.bookTitle}>{b.title}</span>
                  </Link></li>))}
              </ul>
            </div>
          </section>)}

        <section className={`${s.wrap} ${s.life}`}>
          <div className={s.head}><h2>The life of Śrīla Gurudeva</h2><More href="/gurudeva/timeline">See the full timeline</More></div>
          <ol>{life.map((m) => <li key={m.slug}><p className={s.when}>{m.when}</p><div><h3>{m.title}</h3><p>{m.summary}</p></div></li>)}
            {/* a photograph completes the last row of four */}
            {life.length % 4 === 3 && <li className={s.lifePhoto}><Image src="/photos/gurudeva-seated-1.webp" alt="Śrīla Gurudeva seated, hands folded" fill sizes="(min-width: 1000px) 24vw, 50vw" /></li>}
          </ol>
        </section>

        <section className={s.archive}>
          <div className={`${s.wrap} ${s.archiveIn}`}>
            <div className={s.archiveHead}>
              <h2>Explore the archive</h2>
              <SearchField />
              <p className={s.intro}>Or carry all of it with you. The Digital WebFolio is the whole archive as one book, and it can be read without internet.</p>
              <More href="/webfolio">Open the WebFolio</More>
            </div>
            <ul>{shelves.map(([l, h, n]) => <li key={h}><Link href={h}><span>{l}</span><span>{n.toLocaleString("en-US")}</span></Link></li>)}</ul>
          </div>
        </section>

        <section className={`${s.wrap} ${s.founder}`}>
          <div className={s.founderPhoto}><Image src="/photos/haladhara.webp" alt="Śrīla Haladhara Swāmī Guru Mahārāja" fill sizes="(min-width: 1000px) 34vw, 100vw" /></div>
          <div>
            <h2>How Taptajīvanam began</h2>
            <p className={s.wishTitle}>{wish[0]}: {wish[1].charAt(0).toLowerCase() + wish[1].slice(1)}</p>
            <p className={s.wish}>{wish[2]}</p>
            <p className={s.founderName}>Śrīla Haladhara Swāmī Guru Mahārāja<span>Founder of Taptajīvanam</span></p>
            <More href="/about/founder">Read his biography</More>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={s.wrap}>
          <div className={s.verse}>
            <p lang="sa-Latn">{SITE.verse}</p>
            <div><p>{SITE.verseTranslation}</p><p className={s.verseSource}>{SITE.verseSource}</p></div>
          </div>
          <div className={s.footCols}>
            {MENU.map((m) => (
              <div key={m.label}><h2>{m.label}</h2><ul>{m.groups.flatMap((g) => g.links).slice(0, 5).map(([l, h]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul></div>))}
            <div><h2>Stay in touch</h2><ul>
              {SITE.social.map((x) => <li key={x.name}><a href={x.href} target="_blank" rel="noreferrer">{x.name}</a></li>)}
              <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
              <li><a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phone}</a></li>
            </ul></div>
          </div>
          <div className={s.footEnd}><p>Dedicated to Śrī Śrīmad Gour Govinda Swāmī Gurudeva</p><p>© Taptajīvanam</p></div>
        </div>
      </footer>
    </div>
  );
}
