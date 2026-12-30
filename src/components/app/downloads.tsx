/* Downloads: the Android, Windows and iOS apps, each by itself, and Gurudeva calendar. */
import Link from "next/link";
import { ArrowRight, Monitor, Smartphone, TabletSmartphone } from "lucide-react";
import { APP } from "@/lib/app-release";
import { calendarDays, todayIndia } from "@/lib/content/calendar-days";
import { longDate, kindOf, isHis } from "@/lib/content/calendar-words";
import { KeepCalendar } from "@/components/calendar/keep";
import { AndroidPart } from "./app-section";
import { GetApp } from "./get-app";
import s from "./downloads.module.css";

/* eslint-disable @next/next/no-img-element */
const Swan = () => <img src={APP.icon} alt="" width={512} height={512} className={s.swan} />;

export async function DownloadsPage() {
  const today = todayIndia(); const next = (await calendarDays()).filter((e) => e.date >= today).slice(0, 4);
  const later = <span className="inline-flex h-11 items-center rounded-full bg-[#f3ece2] px-5 text-[14px] font-medium text-[#6b6058]">Comes later</span>;
  const apps = [
    { id: "android", name: "Android app", for: "Phones and tablets", icon: TabletSmartphone, text: "Lectures, books, his diary and photographs. Save a lecture and hear it without internet.", act: <GetApp className="md:max-lg:gap-1.5 md:max-lg:px-4 md:max-lg:text-[13px]" />, foot: `${APP.needs} · ${APP.size}`, art: <span className={s.phone}><img src="/app/home.webp" alt="The home screen of the app, with Śrīla Gurudeva" width={600} height={1298} /></span> },
    { id: "windows", name: "Windows app", for: "Computers and laptops", icon: Monitor, text: "For hearing his lectures and reading his books at your desk. It is not ready yet.", act: later, foot: "Until then, use this website in any browser", art: <span className={s.laptop}><span><Swan /></span></span> },
    { id: "ios", name: "iOS app", for: "iPhone and iPad", icon: Smartphone, text: "The same app as on Android, for iPhone and iPad. It is not ready yet.", act: later, foot: "Until then, use this website in any browser", art: <><span className={s.pad}><Swan /></span><span className={`${s.phone} ${s.blank}`}><Swan /></span></> },
  ];
  return (
    <div className="bg-white">
      <section className="bg-[linear-gradient(180deg,#fff_0%,#fdf5e9_100%)]"><div className="mx-auto max-w-6xl px-5 pb-12 pt-9 sm:pb-16 sm:pt-12">
        <h1 className="text-[27px] font-semibold leading-tight tracking-[-0.03em] text-[#211a15] sm:text-[38px]">Downloads</h1>
        <p className="mt-2 max-w-[560px] text-[14px] leading-relaxed text-[#5d534b] sm:text-[15.5px]">Keep Śrīla Gurudeva’s words with you, on every device.</p>
        <div className="mt-7 grid gap-4 md:grid-cols-3 lg:gap-6">{apps.map((a) => (
          <article key={a.id} id={a.id} className={s.card} data-ready={a.id === "android" || undefined}>
            <div aria-hidden={a.id !== "android"} className={s.art}>{a.art}</div>
            <div className="flex flex-1 flex-col p-5 lg:p-6">
              <h2 className="flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.015em] text-[#211a15] lg:text-[20px]"><a.icon size={19} strokeWidth={1.7} className="text-[#853500]" />{a.name}</h2>
              <p className="mt-0.5 text-[13px] text-[#6b6058]">{a.for}</p>
              <p className="mb-5 mt-3 text-[13.5px] leading-relaxed text-[#5d534b]">{a.text}</p>
              <div className="mt-auto">{a.act}<p className="mt-2.5 text-[12.5px] text-[#6b6058]">{a.foot}</p></div>
            </div>
          </article>))}</div>
      </div></section>

      <section id="calendar" className="scroll-mt-20 border-t border-[#f0e4d1]"><div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 sm:py-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:gap-14">
        <div>
          <h2 className="text-[23px] font-semibold tracking-[-0.025em] text-[#211a15] sm:text-[32px]">Gurudeva calendar</h2>
          <p className="mt-3 max-w-[460px] text-[14px] leading-relaxed text-[#5d534b] sm:text-[15.5px]">Every Ekādaśī and festival of 2027, with a photograph of Śrīla Gurudeva for each month. Print it for your wall, or have its days in your phone.</p>
          <ul className="mb-7 mt-6 border-t border-[#eadfce]">{next.map((e) => <li key={e.date + e.title} className="flex items-baseline gap-3 border-b border-[#f0e7d9] py-2.5 text-[13.5px]"><span className="w-[112px] shrink-0 text-[#6b6058]">{longDate(e.date, false).replace(/^\w+ /, "")}</span><span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: kindOf(e.kind).ink }} /><span className={`font-medium ${isHis(e.title) ? "text-[#853500]" : "text-[#211a15]"}`}>{e.title}</span></li>)}</ul>
          <KeepCalendar />
          <Link href="/resources/vaishnava-calendar" className="group mt-4 inline-flex items-center gap-1.5 py-1 text-[14px] font-medium text-[#853500]">Open the calendar <ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link>
        </div>
        <Link href="/resources/vaishnava-calendar" className={s.wall} aria-label="Open Gurudeva calendar"><img src="/calendar/page.webp" alt="A page of the printed calendar for 2027, with a photograph of Śrīla Gurudeva" loading="lazy" /><img src="/calendar/cover.webp" alt="The cover of the calendar for 2027" loading="lazy" /></Link>
      </div></section>

      <AndroidPart />
    </div>
  );
}
