import Image from "next/image";
import { wordCounts } from "@/lib/content/quotes";
import { WORD_ROUTES } from "@/components/tattva/quote-text";
import { FOCUS, W } from "@/components/tattva/parts";
import t from "@/components/tattva/tattva.module.css";
import c from "./words.module.css";
import { Tabs } from "./tabs";
import { WORD_KINDS, type WordKind } from "./kinds";

/** The top of every page of his words: what it is, him speaking, and the way to the other kinds. */
export async function WordsFrame({ at }: { at: WordKind }) {
  const n = await wordCounts();
  return (
    <section className={t.ground}>
      <div className={`${W} relative flex min-h-[176px] items-center md:min-h-[228px]`}>
        <div className="relative z-10 max-w-[560px] py-8 pr-[92px] md:pr-0">
          <p className="text-[13px] font-semibold text-[#a24a0c]">His words</p>
          <h1 className="mt-1 text-[28px] font-semibold leading-[1.12] tracking-[-0.028em] text-[#1a1a1a] sm:text-[36px]">{at.title}</h1>
          <p className="mt-2.5 text-pretty text-[14px] leading-relaxed text-[#5f5148]">{at.intro}</p>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-5 w-[190px] sm:right-8"><Image src="/photos/gurudeva-harikatha-sm.webp" alt="Śrīla Gurudeva speaking on the scriptures" width={700} height={945} priority className={c.figure} /></div>
      </div>
      <div className={c.bar}><nav aria-label="His words" className={W}><Tabs className={t.tabs} focus={FOCUS} at={WORD_ROUTES[at.kind]} tabs={WORD_KINDS.map((k) => ({ href: WORD_ROUTES[k.kind], label: k.tab, n: n[k.kind] }))} /></nav></div>
    </section>);
}
