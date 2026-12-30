/* The first screen: Śrī Gopāl Jiu, whole, down to His lotus feet. The photograph passes without an edge into air made of its own
   colours, and nothing is ever placed over Him. */
import Link from "next/link";
import { ArrowDown, BookOpen } from "lucide-react";
import { OpenBook } from "@/components/books/open-link";
import s from "./gopal.module.css";

export function Hero({ book }: { book: { slug: string } | null }) {
  return (
    <section className={s.hero} aria-label="Śrī Gopāl Jiu">
      <span aria-hidden className={s.air} />
      <div className={s.heroIn}>
        <div className={s.heroText}>
          <p className={s.eyebrow}>His beloved Deity</p>
          <h1 className={s.name}>Śrī Gopāl Jiu</h1>
          <p className={s.of}>of Gaḍeigiri, Odisha</p>
          <blockquote className={s.heroQuote}>
            <p>“From my boyhood this deity has occupied my heart. Everywhere I look I am seeing Him.”</p>
            <footer>Śrīla Gurudeva, speaking in Gaḍeigiri, 18 March 1991</footer>
          </blockquote>
          <div className={s.heroGo}>
            <a href="#journey" className={s.btn}>How He came to us<ArrowDown size={16} /></a>
            {book && <OpenBook slug={book.slug} href={`/books/${book.slug}`} className={s.btn2}><BookOpen size={16} />Read the book</OpenBook>}
          </div>
        </div>
        <Link href="/gurudeva/gallery/gopal-jiu" className={s.altar} aria-label="Śrī Gopāl Jiu: see more photographs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/gallery/large/218.webp" width={987} height={1172} alt="Śrī Gopāl Jiu, standing among marigolds" fetchPriority="high" className={s.him} />
        </Link>
      </div>
    </section>
  );
}
