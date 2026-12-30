import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { THANKS } from "@/components/home/home-data";
import { FIRST } from "./thanks-data";
import { ThanksMap } from "./thanks-map";
import { More, W } from "./more";
import s from "./about.module.css";

export function ThankList() {
  return (
    <div className="bg-white">
      <section className={s.night}>
        <div className={`${W} pb-14 pt-11 sm:pt-14`}>
          <div className="grid gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-end">
            <h1 className="text-[31px] leading-[1.1] !text-white sm:text-[42px]">Our Thank List</h1>
            <p className="max-w-[36rem] text-[15.5px] leading-[1.7] text-[#f6dfc3] [text-wrap:pretty] sm:text-[16.5px]">This archive is being built by the efforts of the disciples, grand-disciples, followers and admirers of Śrī Śrīmad Gour Govinda Swāmī Gurudeva.</p>
          </div>
          <div className="mt-10 sm:mt-12"><ThanksMap /></div>
        </div>
      </section>

      <section className="border-b border-[#efe4cf] bg-[linear-gradient(120deg,#fdf6ea,#fbe6cb)]">
        <figure className={`${W} grid items-end gap-x-14 sm:grid-cols-[210px_minmax(0,1fr)] lg:grid-cols-[270px_minmax(0,1fr)]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/legacy/prabhupada.webp" alt="Śrīla Prabhupāda" loading="lazy" className="order-last mx-auto w-[210px] sm:order-none sm:w-full sm:pt-8" />
          <div className="pt-12 sm:self-center sm:py-14">
            <blockquote className={`${s.gentium} max-w-[40rem] text-[24px] leading-[1.35] text-[#4c1b00] [text-wrap:balance] sm:text-[32px]`}>“Your love for me will be shown by how you cooperate with one another.”</blockquote>
            <figcaption className="mt-4 text-[14px] text-[#7a5230]">His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda</figcaption>
          </div>
        </figure>
      </section>

      <section className={`${W} py-14 sm:py-20`}>
        <h2 className="text-[24px] text-ink sm:text-[30px]">With gratitude</h2>
        <ul className="mt-7 grid border-t border-line sm:grid-cols-2 sm:gap-x-14">
          {FIRST.map((f) => <li key={f.title} className="border-b border-line py-5"><h3 className="text-[17px] leading-snug text-[#6b2a00]">{f.title}</h3>{f.names?.length ? <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{f.names.join(", ")}</p> : null}</li>)}
        </ul>
        <h2 className="mt-14 text-[20px] text-ink sm:text-[22px]">Every kind of service</h2>
        <ul className="mt-6 grid gap-x-12 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {THANKS.map(([I, t, d]) => (
            <li key={t} className="flex gap-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(140deg,#fdebd0,#f8d9ab)] text-[#853500]"><I size={19} /></span>
              <div><h3 className="text-[15.5px] text-ink">{t}</h3><p className="mt-0.5 text-[14px] leading-relaxed text-ink-2">{d}</p></div></li>))}
        </ul>
        <div className="mt-14 flex flex-col gap-6 rounded-2xl bg-[#fbf3e6] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div><p className="text-[16.5px] font-semibold text-ink">Would you like to serve too?</p><p className="mt-1 max-w-[34rem] text-[14.5px] leading-relaxed text-ink-2">Transcribing, translating, editing, photographs, design: every offering is welcome. If a name is missing here, please tell us.</p></div>
          <Link href="/about/contact" className="group inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full bg-[#853500] px-6 text-[14px] font-medium text-white transition hover:bg-[#6b2a00] sm:self-auto">Offer your service<ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></Link>
        </div>
        <p className="mt-8 text-[13.5px] text-ink-3">The Thank List was written by Yati Śekhara Dāsa in Bhubaneswar, on Padminī Ekādaśī, 29 July 2023.</p>
      </section>
      <More at="/thank-list" />
    </div>
  );
}
