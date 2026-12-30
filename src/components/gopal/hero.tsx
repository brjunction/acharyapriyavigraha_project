/* The first screen: darśana. The light of a lamp rises from His lotus feet to His face, and the doorway of the altar is drawn around
   Him. The photograph is shown whole, and nothing is ever placed over Him. */
import Link from "next/link";
import { ArrowDown, BookOpen } from "lucide-react";
import { OpenBook } from "@/components/books/open-link";
import s from "./gopal.module.css";

/* The rounded arch that stands behind Deities (prabhāvalī), drawn as two halves that meet above Him. */
const ARCH = "M0 118.7V48C0 20 22 0 50 0S100 20 100 48V118.7";
const L = "M50 0C22 0 0 20 0 48V118.7", R = "M50 0C78 0 100 20 100 48V118.7";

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
          <svg aria-hidden viewBox="-6 -7 112 126" className={s.arch}>
            <defs><clipPath id="gj-arch" clipPathUnits="objectBoundingBox"><path transform="scale(.01 .0084246)" d={ARCH + "Z"} /></clipPath>
              <linearGradient id="gj-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3d79a" /><stop offset=".6" stopColor="#c99a55" /><stop offset="1" stopColor="#c99a55" stopOpacity=".15" /></linearGradient></defs>
            {[L, R].map((d) => <g key={d} fill="none" stroke="url(#gj-gold)">
              <path d={d} pathLength={1} className={s.line} strokeWidth=".32" transform="translate(50 118.7) scale(1.036 1.0152) translate(-50 -118.7)" />
              <path d={d} pathLength={1} className={`${s.line} ${s.line2}`} strokeWidth=".16" transform="translate(50 118.7) scale(1.062 1.0261) translate(-50 -118.7)" />
              <path d={d} className={s.rays} strokeWidth="1.5" transform="translate(50 118.7) scale(1.094 1.0395) translate(-50 -118.7)" /></g>)}
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/gallery/large/218.webp" width={987} height={1172} alt="Śrī Gopāl Jiu, standing among marigolds" fetchPriority="high" className={s.him} />
        </Link>
      </div>
    </section>
  );
}
