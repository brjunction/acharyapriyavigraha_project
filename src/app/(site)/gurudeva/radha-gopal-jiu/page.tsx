import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cmsOverride } from "@/lib/cms/render";
import { sql, hasDb } from "@/lib/db";
import { langName, langNative } from "@/lib/content/book-langs";
import { BookFace } from "@/components/books/book-face";
import { OpenBook } from "@/components/books/open-link";
import { Hero } from "@/components/gopal/hero";
import { SectionNav } from "@/components/gopal/section-nav";
import { Journey } from "@/components/gopal/journey";
import { Family } from "@/components/gopal/family";
import { Place } from "@/components/gopal/place";
import { Darsana } from "@/components/gopal/darsana";
import { Seen } from "@/components/gopal/seen";
import { BOOK, FESTIVALS, LIFE, NIGHT, SLOKA } from "@/components/gopal/content";
import s from "@/components/gopal/gopal.module.css";

export const metadata = { title: "Śrī Gopāl Jiu, his beloved Deity", description: "Śrī Gopāl Jiu of Gaḍeigiri, the beloved Deity of Śrī Śrīmad Gour Govinda Swāmī Gurudeva: how He came from Vṛndāvana, who served Him, His temple, His festivals and the books about Him.", alternates: { canonical: "/gurudeva/radha-gopal-jiu" }, openGraph: { images: ["/photos/gallery/large/218.webp"] } };
export const revalidate = 300;

type Book = { slug: string; title: string; cover_url: string | null; language: string };
const G = "/photos/gallery/large";
/* eslint-disable @next/next/no-img-element */

/** One of the two dreams: the hour, the place, and what was said. */
function Dream({ d, className = "" }: { d: { time: string; place: string; scene: string; lines: string[][] }; className?: string }) {
  let n = 0;
  return <div className={`${s.dream} ${className}`}>
    <p className={s.hour}>{d.time}<small>in the morning</small></p><h3>{d.place}</h3><p className={s.scene}>{d.scene}</p>
    {d.lines.map(([who, t, by]) => <blockquote key={t} className={who === "h" ? s.answer : ""} style={{ "--n": n++ } as React.CSSProperties}><p>“{t}”</p>{by && <footer>{by}</footer>}</blockquote>)}
  </div>;
}

/** Śrī Gopāl Jiu, the beloved Deity of Śrīla Gurudeva: the śloka, His story, those who served Him, and the books about Him. */
export default async function Page() {
  const cms = await cmsOverride("/gurudeva/radha-gopal-jiu"); if (cms) return cms;
  let books: Book[] = [{ slug: BOOK.split("/").pop()!, title: "Gopal Jiu - English", cover_url: null, language: "en" }, { slug: "gopal-jiu", title: "Gopal Jiu - नेपाली", cover_url: null, language: "ne" }];
  if (hasDb()) { try { books = (await sql`select slug, title, cover_url, language from books where status = 'published' and library = 'main' and (title ilike '%gopal jiu%' or title ilike '%gopāl jiu%') order by language = 'en' desc, title`) as Book[]; } catch {} }
  let w = 0;
  return (
    <div className={s.page}>
      <Hero book={books[0] || null} />
      <SectionNav />

      <section id="sloka" className={s.sloka}>
        <Seen className={s.slokaIn} at={0.3}>
          <figure className={s.side}><img src={`${G}/42.webp`} width={1307} height={2000} alt="Śrīla Gurudeva after taking sannyāsa" loading="lazy" /><figcaption>Śrīla Gurudeva</figcaption></figure>
          <div className={s.verse}>
            <img src="/photos/gopal/lettering.webp" width={1355} height={325} alt="गोपाल जीऊ" className={s.lettering} />
            <h2 className={s.verseName}>The first words of His book</h2>
            <p lang="sa" className={s.deva}>{SLOKA.deva.map((l, i) => <span key={i}>{l.map((x) => <span key={x} className={s.word} style={{ "--n": w++ } as React.CSSProperties}>{x} </span>)}</span>)}</p>
            <p lang="sa-Latn" className={s.roman}>{SLOKA.roman.map((l) => <span key={l}>{l}</span>)}</p>
            <span aria-hidden className={s.thin} />
            <p className={s.meaning}>{SLOKA.first}</p>
            <p className={s.meaning2}>{SLOKA.second}</p>
            <p className={s.src}><Link href={`${BOOK}/invocation`}>Gopal Jiu, Invocation</Link></p>
          </div>
          <figure className={s.side}><img src={`${G}/16.webp`} width={1163} height={2000} alt="Śrī Gopāl Jiu" loading="lazy" /><figcaption>Śrī Gopāl Jiu</figcaption></figure>
        </Seen>
      </section>

      <section id="journey" className={s.journeyBand}>
        <div className={s.wrap}>
          <header className={s.head}><h2>How Gopāl came from Vṛndāvana</h2><p>Śrīla Gurudeva told this story himself. Gopāl chose the house where He wished to live.</p></header>
          <Journey />
        </div>
      </section>

      <section id="nama" className={s.nama}>
        <Seen className={s.namaIn}>
          <p className={s.namaQ}>“He came all the way from Vrindavan only to hear <em>nāma-saṅkīrtana</em>. He did not come to take food. He has no deficiency. He came here only for hearing <em>nāma</em>.”</p>
          <p className={s.namaBy}>What Śrīla Gurudeva told Ghanashyam Giri. Gopāl is <em>nāmapriya-ṭhākura</em>, the Lord who is always eager to hear the holy name.</p>
          <Link href="/teachings/kirtans" className={s.more}>Hear Śrīla Gurudeva’s kīrtanas<ArrowRight size={15} /></Link>
        </Seen>
      </section>

      <section id="family" className={s.wrap + " " + s.pad}>
        <header className={s.head}><h2>The family that served Him</h2><p>From father to son for ten generations, until He was placed in the care of Śrīla Gurudeva.</p></header>
        <Family />
        <p className={s.note}>The early dates are approximate, as given in the book’s first appendix.</p>
      </section>

      <section id="life" className={s.lifeBand}>
        <div className={`${s.wrap} ${s.life}`}>
          <div className={s.lifeSide}>
            <h2>Śrīla Gurudeva and Gopāl</h2><p>From the beginning of his life until his last breath.</p>
            <figure><img src={`${G}/114.webp`} width={1418} height={2000} alt="Śrīla Gurudeva writing at his desk" loading="lazy" /><figcaption>Writing at his desk</figcaption></figure>
          </div>
          <ol className={s.lifeList}>{LIFE.map((x) => <li key={x.title}><Seen>
            <p className={s.where}>{x.when}</p><h3>{x.title}</h3><p>{x.text}</p>
            {x.quote && <blockquote>“{x.quote}”</blockquote>}
            {x.href && <Link href={x.href} className={s.more}>{x.link}<ArrowRight size={15} /></Link>}
          </Seen></li>)}</ol>
        </div>
      </section>

      <section id="night" className={s.night}>
        <div className={s.wrap}>
          <header className={s.head}><h2>One night, two dreams</h2><p>Ghanashyam Giri had little help in serving Gopāl, yet he hesitated to give Him to Śrīla Gurudeva. Then Gopāl spoke to them both, on the same morning.</p></header>
          <Seen className={s.dreams} at={0.15}><Dream d={NIGHT.gurudeva} /><span aria-hidden className={s.between} /><Dream d={NIGHT.ghanashyam} className={s.dream2} /></Seen>
          <Seen className={s.gift}><p>When they met twelve days later, they found that He had come to both of them. Tulasī and water were brought, and Ghanashyam Giri placed his gift in Śrīla Gurudeva’s hand three times, as Bali Mahārāja gave to Lord Vāmanadeva.</p><blockquote>“First I donate to you Sri Radha Gopal Jiu.”</blockquote></Seen>
        </div>
      </section>

      <section id="temple" className={s.wrap + " " + s.pad}>
        <header className={s.head}><h2>A temple for Gopāl</h2></header>
        <div className={s.temple}>
          <figure className={s.big}><img src={`${G}/64.webp`} width={2000} height={1750} alt="The new temple of Gopāl in Gaḍeigiri" loading="lazy" /><figcaption>The new temple of Gopāl</figcaption></figure>
          <div className={s.templeText}>
            <blockquote><p>“I have this desire that here in Gopal’s place something be built. That will make me happy.”</p><footer>Śrīla Gurudeva, 18 March 1991</footer></blockquote>
            <dl>
              <div><dt>15 November 1993</dt><dd>Śrīla Gurudeva records everything in the name of ISKCON, the institution of his spiritual master.</dd></div>
              <div><dt>17 January 1994</dt><dd>He lays the foundation stone and installs Anantaśeṣa.</dd></div>
              <div><dt>Vasanta-pañcamī</dt><dd>The temple of Śrī Śrī Rādhā-Gopāl Jiu opens. The day is celebrated every year.</dd></div>
            </dl>
            <figure className={s.old}><img src={`${G}/62.webp`} width={356} height={207} alt="The old temple of Gopāl in 1980" loading="lazy" /><figcaption>The same place in 1980, a small temple among the trees</figcaption></figure>
            <Link href="/gurudeva/iskcon-gadei-giri" className={s.more}>Visit ISKCON Gaḍeigiri<ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>

      <section id="place" className={s.placeBand}>
        <div className={s.wrap}>
          <header className={s.head}><h2>Gaḍeigiri, where Gopāl lives</h2><p>The village and the places around it, in the life of Śrīla Gurudeva. Choose a place on the map.</p></header>
          <Place />
        </div>
      </section>

      <section id="darsana" className={s.darsana}>
        <div className={s.wrap}>
          <header className={s.head}><h2>Darśana</h2><p>Choose a photograph to see Him larger.</p></header>
          <Darsana />
        </div>
      </section>

      <section id="festivals" className={s.wrap + " " + s.pad}>
        <header className={s.head}><h2>His festivals in Gaḍeigiri</h2><p>Some of these are not usually observed so fully in other ISKCON centres. For exact dates, see the ISKCON calendar.</p></header>
        <ol className={s.fest}>{FESTIVALS.map(([m, t, d]) => <li key={t}><p className={s.where}>{m}</p><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>

      <section id="books" className={s.booksBand}>
        <div className={`${s.wrap} ${s.books}`}>
          <div className={s.booksText}>
            <h2>The books about Him</h2>
            <p>“Gopal Jiu, the Beloved Deity of Srila Gour Govinda Swami” gives the whole story: the village, the Giri family, and the life of Śrīla Gurudeva. The story on this page is taken from it.</p>
            <Link href="/teachings/books" className={s.more}>All books<ArrowRight size={15} /></Link>
          </div>
          <div className={s.shelf}>{books.map((b) => <OpenBook key={b.slug} slug={b.slug} href={`/books/${b.slug}`} label={`Read ${b.title}`} className={`group ${s.book}`}>
            <BookFace src={b.cover_url} title={b.title} sizes="220px" lift /><span className={s.bookName}>{langNative(b.language)}{langNative(b.language) !== langName(b.language) && <small>{langName(b.language)}</small>}</span><span className={s.bookGo}>Open the book<ArrowRight size={14} /></span>
          </OpenBook>)}</div>
        </div>
      </section>
    </div>
  );
}
