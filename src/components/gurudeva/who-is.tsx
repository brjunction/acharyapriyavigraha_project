/* eslint-disable @next/next/no-img-element */
import { LIFE_BOOK, withLife } from "@/lib/content/life-book";
import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import { sql, hasDb } from "@/lib/db";
import { VMask } from "@/components/motifs";
import { Seen } from "./seen";
import s from "./who-is.module.css";

/** Books about him, in the order to read them. Each opens when it is in the library; the others show as coming. */
const ABOUT = [
  { match: "krsnalingita|kṛṣṇāliṅgita|krishnalingita", title: "Kṛṣṇāliṅgita Vigraha", note: "The official biography, volume by volume." },
  { match: "gopal jiu|gopāl jiu|gopaljiu", title: "Gopāl Jiu", note: "His beloved Deity, and the family that served Him for generations." },
  { match: "when good fortune arises", title: "When Good Fortune Arises", note: "Memories of his life and pastimes." },
];
const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Shot = { n: number; w: number; h: number; alt: string; cap: string; tall?: boolean };
type Chapter = { years: string; title: string; text: string; shots: Shot[]; more?: [string, string][] };
const A = "/teachings/articles/";
/** His life in six parts. Every photograph is shown whole. */
const LIFE: Chapter[] = [
  { years: "1929", title: "A boy who served Gopāl",
    text: "He was born on 2 September 1929 in Jagannāthapura, a village near Jagannātha Purī in Odisha, and named Braja Bandhu Manik. He grew up mostly with his mother’s family, the Giris of Gaḍeigiri, Gauḍīya Vaiṣṇavas known for their kīrtana. As a quiet and serious boy he spent his free time serving the family Deity, Śrī Gopāl Jiu, and he was deeply attached to the Śrīmad-Bhāgavatam.",
    shots: [{ n: 219, w: 1047, h: 685, alt: "A thatched village house under trees", cap: "The house of his birth" }, { n: 218, w: 987, h: 1172, alt: "Śrī Gopāl Jiu", cap: "Śrī Gopāl Jiu" }],
    more: [["His early life", A + "his-early-life"], ["How Gopāl came to Gaḍeigiri", A + "how-gopal-came-to-gadeigiri"]] },
  { years: "1952", title: "Householder and teacher",
    text: "He studied at Utkal University, earning B.A. and B.Ed. degrees, and became a government school teacher. He married in 1952, and after his father passed away in 1955 he supported the family.",
    shots: [{ n: 33, w: 1047, h: 661, alt: "The front of Bunbehari High School", cap: "Bunbehari High School, Kujang, where he taught" }, { n: 29, w: 1765, h: 1872, alt: "Braja Bandhu Manik as a young man", cap: "From his university days" }] },
  { years: "1974 and 1975", title: "He meets Śrīla Prabhupāda",
    text: "In April 1974 he left home with a Bhagavad-gītā, two gāmuchās and a notebook. In September 1974, at ISKCON’s centre in Vṛndāvana, he met His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda, who soon initiated him as Gour Govinda Dāsa. On 20 April 1975, at the opening of the Śrī Śrī Kṛṣṇa-Balarāma temple in Vṛndāvana, he accepted sannyāsa.",
    shots: [{ n: 42, w: 1307, h: 2000, alt: "Śrīla Gurudeva seated with his sannyāsa daṇḍa", cap: "After taking sannyāsa", tall: true }],
    more: [["How he came to Śrīla Prabhupāda", A + "how-he-came-to-srila-prabhupada"]] },
  { years: "1975 to 1991", title: "A mud hut, and then a temple",
    text: "On Śrīla Prabhupāda’s order he began ISKCON’s centre in Bhubaneswar on an overgrown plot of land, living in a mud hut. Śrīla Prabhupāda came in January 1977 and stayed there, and on 2 February, the appearance day of Lord Nityānanda, he laid the foundation stone. After about sixteen years of work, the temple of Śrī Śrī Kṛṣṇa-Balarāma was opened in 1991.",
    shots: [{ n: 125, w: 2000, h: 1580, alt: "Śrīla Gurudeva among the workers, laying concrete", cap: "Śrīla Gurudeva laying the concrete" }, { n: 40, w: 522, h: 783, alt: "Śrīla Prabhupāda walking, Śrīla Gurudeva behind him", cap: "Śrīla Prabhupāda in Bhubaneswar, Śrīla Gurudeva behind him" }],
    more: [["Three instructions, and a mud hut", A + "three-instructions-and-a-mud-hut"], ["Seventeen days in the hut", A + "seventeen-days-in-the-hut"]] },
  { years: "1985 to 1995", title: "Preaching around the world",
    text: "He began accepting disciples in 1985, joined ISKCON’s Governing Body Commission in 1987, and for about eleven years preached across India, Europe, Australia, Southeast Asia and America. He translated Śrīla Prabhupāda’s books into Odia, and his lectures, full of the Śrīmad-Bhāgavatam and the mood of Śrī Caitanya Mahāprabhu, were later compiled into many books.",
    shots: [{ n: 222, w: 1962, h: 1468, alt: "Śrīla Gurudeva speaking with both arms raised, a book open before him", cap: "Speaking from the scriptures" }],
    more: [["Every country, year by year", "/gurudeva/timeline"]] },
  { years: "1996", title: "Departure",
    text: "In early 1996 he visited Gaḍeigiri and Bhubaneswar, and then went to Śrīdhāma Māyāpur, where he left this world on 9 February 1996. His samādhi is in Bhubaneswar, in the mud hut that was his place of bhajana for many years.",
    shots: [{ n: 85, w: 1155, h: 1742, alt: "Śrīla Gurudeva seated under a decorated tree", cap: "Śrīla Gurudeva in 1995", tall: true }],
    more: [["His last days", A + "his-last-days"]] },
];
const FACTS: [string, string, string][] = [
  ["Born", "2 September 1929", "Jagannāthapura, near Jagannātha Purī"],
  ["Sannyāsa", "20 April 1975", "Vṛndāvana, from Śrīla Prabhupāda"],
  ["Temple opened", "1991", "Kṛṣṇa-Balarāma, Bhubaneswar"],
  ["Left this world", "9 February 1996", "Śrīdhāma Māyāpur"],
];
const TAUGHT: [number, string, string, string][] = [
  [81, "The holy name is everything", "One duty and one shelter, and what we should wish for while we chant.", "the-holy-name-is-everything"],
  [141, "How does one find a Guru?", "What a sincere heart asks for, and who answers it.", "how-does-one-find-a-guru"],
  [8, "Why Mahāprabhu stayed in Purī", "The mood of Śrī Caitanya Mahāprabhu before Lord Jagannātha.", "why-mahaprabhu-stayed-in-puri"],
  [10, "The branch and the moon", "Small pictures from daily life that he used to open a deep subject.", "the-branch-and-the-moon"],
];
const FACES: [number, string][] = [[18, "Śrīla Gurudeva smiling, in a flower garland"], [184, "Śrīla Gurudeva smiling"], [155, "Śrīla Gurudeva chanting on his beads"], [61, "Śrīla Gurudeva with a raised finger"], [118, "Śrīla Gurudeva speaking from the Śrīmad-Bhāgavatam"]];
const NEXT: [string, string, string][] = [
  ["Life timeline", "His life year by year, with the countries he visited", "/gurudeva/timeline"],
  ["Devotional Diary", "His prayers to Śrī Gopāl Jiu", "/gurudeva/diaries"],
  ["Smṛti Bhavan", "Every remembrance in one place", "/gurudeva/smriti-bhavan"],
  ["Śrīla Prabhupāda", "His beloved spiritual master", "/gurudeva/srila-prabhupada"],
];
const photo = (n: number) => `/photos/gallery/large/${n}.webp`;
const small = (n: number) => `/photos/gallery/small/${n}.webp`;

export async function WhoIsGurudeva() {
  let books: { slug: string; title: string; cover_url: string | null; description: string | null; category: string | null }[] = [];
  if (hasDb()) { try { books = (await sql`select slug, title, cover_url, description, category from books where status = 'published' and library = 'main' order by position, title`) as any[]; } catch {} }
  const life = withLife(books).find((b) => b.slug === LIFE_BOOK.slug)!;
  const about = ABOUT.map((a) => ({ ...a, book: books.find((b) => new RegExp(a.match).test(fold(b.title))) }));
  const more = books.filter((b) => /about|biograph|life/i.test(b.category || "") && !about.some((a) => a.book?.slug === b.slug));
  const books_ = [{ title: life.title, note: "His whole life as one story, from Gaḍeigiri to Māyāpur.", slug: life.slug as string | undefined, cover: life.cover_url as string | null | undefined }, ...about.map((a) => ({ title: a.book?.title || a.title, note: a.note, slug: a.book?.slug, cover: a.book?.cover_url })), ...more.filter((b) => b.slug !== life.slug).map((b) => ({ title: b.title, note: b.description || "", slug: b.slug, cover: b.cover_url }))];
  return (
    <div className={s.page}>
      <section className={s.hero}>
        <VMask name="mandala-saffron" className={s.mandala} />
        <div className={`${s.wrap} ${s.heroIn}`}>
          <div className={s.heroText}>
            <p className={s.kicker}>Śrī Śrīmad Gour Govinda Swāmī Gurudeva</p>
            <h1>Who is Śrīla Gurudeva?</h1>
            <p className={s.lead}>A dear disciple of Śrīla Prabhupāda, a sannyāsī of ISKCON from Odisha, and a teacher of the Śrīmad-Bhāgavatam. His words, spoken in simple English with the depth of the Gauḍīya ācāryas, still guide devotees around the world.</p>
            <div className={s.actions}><a href="#life" className={s.primary}>Read his life</a><Link href="/gurudeva/timeline" className={s.quiet}><span>Life timeline</span><ArrowRight size={15} /></Link></div>
          </div>
          <img src="/photos/gurudeva-cut-garland.webp" srcSet="/photos/gurudeva-cut-garland-sm.webp 723w, /photos/gurudeva-cut-garland.webp 1446w" sizes="(min-width: 900px) 640px, 440px" width={1446} height={1118} alt="Śrī Śrīmad Gour Govinda Swāmī Gurudeva, smiling, in a flower garland" className={s.figure} fetchPriority="high" />
        </div>
      </section>
      <div className={s.facts}><div className={s.wrap}><dl>{FACTS.map(([k, v, t]) => <div key={k}><dt>{k}</dt><dd>{v}</dd><dd>{t}</dd></div>)}</dl></div></div>

      <section id="life" className={s.part} style={{ scrollMarginTop: 40 }}>
        <div className={s.wrap}>
          <h2 className={s.h2}>His life</h2>
          <div>
            {LIFE.map((c) => (
              <article key={c.title} className={s.chapter}>
                <Seen className={`${s.words} ${s.rise}`}>
                  <p className={s.years}>{c.years}</p><h3>{c.title}</h3><p className={s.text}>{c.text}</p>
                  {c.more && <div className={s.more}>{c.more.map(([t, h]) => <Link key={h} href={h} className={s.quiet}><span>{t}</span><ArrowRight size={15} /></Link>)}</div>}
                </Seen>
                <Seen className={`${s.pics} ${s.rise} ${c.shots.length > 1 ? s.pair : ""}`}>
                  {c.shots.map((p) => <figure key={p.n} className={`${s.shot} ${p.tall ? s.tall : ""}`}><img src={photo(p.n)} width={p.w} height={p.h} alt={p.alt} loading="lazy" /><figcaption>{p.cap}</figcaption></figure>)}
                </Seen>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={s.band}>
        <VMask name="mandala-saffron" className={s.mandala} />
        <div className={`${s.wrap} ${s.bandIn}`}>
          <Seen className={`${s.bandWords} ${s.rise}`}>
            <blockquote>“Kṛṣṇa sent him.”</blockquote>
            <p className={s.cite}>Śrīla Prabhupāda, room conversation, Bombay, 5 January 1977</p>
            <div className={s.letter}>“You have my full blessings and you try your best and you will be successful.”<p className={s.cite} style={{ fontFamily: "var(--font-sans)" }}>Śrīla Prabhupāda, letter to Śrīla Gurudeva, Māyāpur, 12 February 1976</p></div>
            <div className={s.more} style={{ marginTop: 28 }}><Link href="/gurudeva/srila-prabhupada#words" className={s.quiet}><span>Read the conversation and the letter</span><ArrowRight size={15} /></Link></div>
          </Seen>
          <img src="/photos/gurudeva-cut-staff.webp" srcSet="/photos/gurudeva-cut-staff-sm.webp 273w, /photos/gurudeva-cut-staff.webp 547w" sizes="230px" width={547} height={1500} alt="Śrīla Gurudeva standing with his staff" className={s.standing} loading="lazy" />
        </div>
      </section>

      <section className={s.part}>
        <div className={s.wrap}>
          <h2 className={s.h2}>What he taught</h2>
          <p className={s.sub}>He spoke on the Śrīmad-Bhāgavatam nearly every day. These short readings, prepared from his lectures, are a good place to begin.</p>
          <div className={s.lessons}>{TAUGHT.map(([n, t, d, slug]) => <Link key={slug} href={A + slug} className={s.lesson}><img src={small(n)} alt="" loading="lazy" /><span><b>{t}</b><p>{d}</p></span></Link>)}</div>
          <div className={s.actions}><Link href="/teachings/audio" className={s.quiet}><span>Listen to his lectures</span><ArrowRight size={15} /></Link></div>
        </div>
      </section>

      <section className={`${s.part} ${s.tint}`}>
        <div className={s.wrap}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}><h2 className={s.h2}>Seeing him</h2><Link href="/gurudeva/gallery" className={s.quiet}><span>All photographs</span><ArrowRight size={15} /></Link></div>
          <div className={s.row}>{FACES.map(([n, alt]) => <Link key={n} href="/gurudeva/gallery"><img src={photo(n)} alt={alt} loading="lazy" style={{ aspectRatio: "0.7" }} /></Link>)}</div>
        </div>
      </section>

      <section id="books" className={s.part} style={{ scrollMarginTop: 40 }}>
        <div className={s.wrap}>
          <h2 className={s.h2}>Books about him</h2>
          <div className={s.books}>
            {books_.map((b) => {
              const inner = <><span className={s.cover}>{b.cover ? <img src={b.cover} alt="" loading="lazy" /> : <BookOpen size={22} strokeWidth={1.4} />}</span><div><h3>{b.title}</h3><p>{b.note}</p>{b.slug ? <small>Read now<ArrowRight size={13} /></small> : <small data-soon="">Coming to the library</small>}</div></>;
              return b.slug ? <Link key={b.title} href={`/books/${b.slug}`} className={s.book}>{inner}</Link> : <div key={b.title} className={s.book}>{inner}</div>;
            })}
          </div>
        </div>
      </section>

      <section className={s.tint} style={{ paddingTop: 64 }}>
        <div className={s.wrap}>
          <h2 className={s.h2}>Continue</h2>
          <nav className={s.next} aria-label="More about Śrīla Gurudeva">{NEXT.map(([t, d, h]) => <Link key={h} href={h}><span><b>{t}</b><i>{d}</i></span><ArrowRight size={17} /></Link>)}</nav>
          <p className={s.source}>Source: <a href="https://gopaljiu.org/?p=3579" target="_blank" rel="noreferrer">Life Sketch, Gopal Jiu Publications</a>. The words of Śrīla Prabhupāda are from his recorded conversations and letters.</p>
        </div>
      </section>
    </div>
  );
}
