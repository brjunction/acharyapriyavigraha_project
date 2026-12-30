"use client";
/* Home page: the books. All of them stand side by side, alike; the one that is pointed at opens its cover a little, and a click opens it. */
import { Languages, Moon, Search } from "lucide-react";
import { picSet } from "@/lib/pic";
import { OpenBook } from "@/components/books/open-link";
import { FOCUS, Go, SERIF, Title, W } from "./ui";
import s from "./parts.module.css";

export type ShelfBook = { slug: string; title: string; lang: string | null; author: string | null; cover: string | null; href: string; chapters: number; inside: string[] };

export function BooksHome({ books }: { books: ShelfBook[] }) {
  const n = books.length; if (!n) return null;
  const lift = (i: number) => Math.round(26 * (1 - ((2 * i) / Math.max(1, n - 1) - 1) ** 2)); // the row rises gently toward its middle
  return (
    <section aria-labelledby="books-title" className={s.morning}>
      <div className={`${W} py-14 sm:py-16`}>
        <div className="reveal text-center">
          <Title><span id="books-title">Read his books, the way you like to read</span></Title>
          <p className="mx-auto mt-3 max-w-[560px] text-balance text-[14.5px] leading-relaxed text-[#5d534b] sm:text-[16px]">Touch a book. It opens over the whole screen, like a book in your hands, and keeps your place for the next time.</p>
        </div>
        <ul className={`reveal ${s.row}`} style={{ "--n": n } as React.CSSProperties}>
          {books.map((b, i) => (
            <li key={b.slug} style={{ "--lift": `${lift(i)}px`, "--late": `${i * 70}ms` } as React.CSSProperties}>
              <OpenBook slug={b.slug} href={b.href} cover={b.cover} label={`Open ${b.title}${b.lang ? `, ${b.lang}` : ""}`} className={`${s.tome} ${FOCUS}`}>
                <span className={s.block}>
                  <span className={s.leaf1}><b>{b.chapters}</b>{b.chapters === 1 ? "chapter" : "chapters"}</span>
                  <span className={s.lid}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {b.cover ? <img {...picSet(b.cover, "150px")} alt="" loading="lazy" /> : <span className={s.bare}>{b.title}</span>}
                  </span>
                </span>
                <span className={s.tomeName}><span style={SERIF}>{b.title}</span><i>{b.lang}</i></span>
              </OpenBook>
            </li>))}
        </ul>
        <div className="reveal mt-9 flex flex-col items-center gap-7 sm:mt-10">
          <div className="flex flex-wrap justify-center gap-2.5"><Go href="/teachings/books" look="saffron">Open the library</Go><Go href="/teachings/magazines" look="line" arrow={false}>Magazines</Go></div>
          <ul className="flex flex-wrap justify-center gap-x-9 gap-y-2.5 text-[13.5px] text-[#5e4632]">
            {([[Search, "Find any word"], [Languages, "Other languages, as they are added"], [Moon, "Night colours, larger letters, bookmarks"]] as const).map(([I, t]) => <li key={t} className="flex items-center gap-2.5"><I size={16} strokeWidth={1.7} className="shrink-0 text-[#a8430a]" />{t}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
