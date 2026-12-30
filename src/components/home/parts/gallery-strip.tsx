"use client";
/* Home page: the way to the gallery. Photographs in their own shape, none cut, passing slowly; they wait while one looks. */
import Link from "next/link";
import { FOCUS, Go, Title, W } from "./ui";
import s from "./parts.module.css";

/** [number, width, height, what it shows, album] */
const PHOTOS: [string, number, number, string, string][] = [
  ["184", 435, 640, "Śrīla Gurudeva smiling", "portraits"], ["129", 640, 430, "Leading kīrtana", "with-devotees"], ["61", 423, 640, "Śrīla Gurudeva", "portraits"], ["214", 433, 640, "Walking hand in hand with a devotee", "with-devotees"],
  ["139", 640, 407, "With devotees in the countryside", "travels-abroad"], ["3", 486, 640, "Speaking hari-kathā", "hari-katha"], ["51", 640, 445, "Sweeping before the chariot, 1993", "ratha-yatra-1993"], ["142", 410, 640, "Chanting on his beads", "everyday"],
  ["254", 640, 453, "Among the building work of the temple", "building-bhubaneswar"], ["117", 458, 640, "Garlanding the picture of Śrīla Prabhupāda", "serving-prabhupada"], ["97", 617, 640, "Śrīla Gurudeva", "portraits"], ["191", 413, 640, "On his Vyāsa-pūjā", "vyasa-puja"],
  ["162", 640, 449, "On the temple steps", "with-devotees"], ["154", 493, 640, "Among the trees", "everyday"],
];

export function GalleryStrip({ photos, albums }: { photos: number; albums: number }) {
  const row = (copy: boolean) => (
    <ul className={s.reel} aria-hidden={copy || undefined}>{PHOTOS.map(([n, w, h, t, a]) => (
      <li key={n}><Link href={`/gurudeva/gallery/${a}`} tabIndex={copy ? -1 : undefined} className={`${s.still} ${FOCUS}`} style={{ aspectRatio: `${w} / ${h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/photos/gallery/small/${n}.webp`} width={w} height={h} alt={copy ? "" : t} loading="lazy" decoding="async" />
      </Link></li>))}</ul>
  );
  return (
    <section aria-labelledby="gallery-title" className="overflow-hidden bg-white py-14 sm:py-16">
      <div className={`${W} reveal flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between`}>
        <div><Title><span id="gallery-title">The gallery</span></Title><p className="mt-3 text-[14.5px] leading-relaxed text-[#5d534b] sm:text-[16px]">{photos ? `${photos} photographs of Śrīla Gurudeva${albums ? ` in ${albums} albums` : ""}` : "Photographs of Śrīla Gurudeva"}, to see large and to keep.</p></div>
        <Go href="/gurudeva/gallery" look="saffron">Open the gallery</Go>
      </div>
      <div className={`reveal ${s.track} mt-8 sm:mt-10`}><div className={s.belt}>{row(false)}{row(true)}</div></div>
    </section>
  );
}
