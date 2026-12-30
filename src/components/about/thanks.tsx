/* Our Thank List: the letter, every name, and the closing prayer, all as written by Yati Śekhara Dāsa. */
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { More, W } from "./more";
import { LETTER, PRAYER, QUOTE, QUOTE_BY } from "./thanks-data";
import { ThanksNames } from "./thanks-names";
import s from "./thanks.module.css";

const text = "text-[17.5px] leading-[1.72] text-[#3d2f33] [text-wrap:pretty] sm:text-[18.5px]";
export function ThankList() {
  return (
    <div className="bg-white">
      <section className={s.top}>
        <div className={`${W} grid gap-9 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16`}>
          <div>
            <h1 className="text-[31px] leading-[1.1] text-[#4a1329] sm:text-[42px]">Our Thank List</h1>
            <figure className="mt-6"><blockquote className={`${s.serif} max-w-[32rem] text-[22px] leading-[1.4] text-[#7d1f43] [text-wrap:balance] sm:text-[27px]`}>{QUOTE}</blockquote><figcaption className="mt-3 text-[14px] text-[#7a5a64]">{QUOTE_BY}</figcaption></figure>
            <a href="#names" className="group mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-[#a3365e] px-6 text-[14px] font-medium text-white transition hover:bg-[#842449]">See the names<ArrowDown size={16} className="transition group-hover:translate-y-0.5" /></a>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/gallery/large/257.webp" width={1491} height={1040} alt="Śrīla Gurudeva among the devotees" fetchPriority="high" className="h-auto w-full rounded-[20px] shadow-[0_40px_60px_-44px_rgba(110,30,60,.8)]" />
        </div>
      </section>

      <section className={`${W} grid gap-x-16 gap-y-7 py-12 sm:py-[72px] lg:grid-cols-[230px_minmax(0,1fr)]`}>
        <div className="border-l-[3px] border-[#e3a5b5] pl-5 lg:self-start"><p className="text-[13.5px] text-[#8d777c]">Written by</p><p className="mt-0.5 text-[17px] font-semibold tracking-[-0.01em] text-[#4a1329]">Yati Śekhara Dāsa</p><p className="mt-2 text-[14px] leading-[1.65] text-[#6d5a5e]">Bhubaneswar, India<br />Padmini Ekadasi<br />July 29, 2023</p></div>
        <div className={`${s.serif} max-w-[44rem] space-y-5`}>{LETTER.map((p) => <p key={p.slice(0, 30)} className={text}>{p}</p>)}</div>
      </section>

      <ThanksNames />

      <section id="prayer" className={`${s.top} ${s.anchor} border-t border-t-[#f1d6db]`}>
        <div className={`${s.serif} mx-auto max-w-[46rem] space-y-5 px-5 py-14 sm:px-6 sm:py-[72px]`}>{PRAYER.map((p) => <p key={p.slice(0, 30)} className={text}>{p}</p>)}</div>
      </section>

      <section className={`${W} flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:py-12`}>
        <div><h2 className="text-[19px] text-ink">Would you like to serve too?</h2><p className="mt-1 max-w-[36rem] text-[14.5px] leading-relaxed text-ink-2">Transcribing, translating, editing, photographs, design: every offering is welcome. If a name is missing here, please tell us.</p></div>
        <Link href="/about/contact" className="group inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full bg-[#a3365e] px-6 text-[14px] font-medium text-white transition hover:bg-[#842449] sm:self-auto">Offer your service<ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></Link>
      </section>
      <More at="/thank-list" />
    </div>
  );
}
