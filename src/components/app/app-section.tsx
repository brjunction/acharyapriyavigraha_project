/* The app: its section on the home page, and the page it is downloaded from. */
import Link from "next/link";
import { ArrowRight, Download, FolderOpen, ShieldCheck, CirclePlay, Moon, ListMusic, Images, NotebookPen, BookOpen } from "lucide-react";
import { APP, APP_QR } from "@/lib/app-release";
import { AppStage } from "./app-stage";
import { GetApp } from "./get-app";
import s from "./app.module.css";

const Qr = () => (
  <div className="hidden items-center gap-4 lg:flex">
    <span className="rounded-2xl bg-white p-2.5 shadow-[0_0_0_1px_rgba(133,53,0,.1),0_14px_28px_-20px_rgba(90,40,5,.5)]"><svg viewBox={`0 0 ${APP_QR.size} ${APP_QR.size}`} className="block size-[84px] text-[#2a1206]" fill="currentColor" shapeRendering="crispEdges" role="img" aria-label="QR code of the download page"><path d={APP_QR.d} /></svg></span>
    <span className="text-[13px] leading-snug text-[#5d534b]"><b className="block font-semibold text-[#211a15]">On a computer?</b>Point your phone’s camera here<br />to open the download on it.</span>
  </div>
);
const Facts = () => <p className="text-[12.5px] text-[#6b6058]">{APP.needs} · {APP.size} · Version {APP.version}</p>;
const Icon = ({ className }: { className: string }) => /* eslint-disable-next-line @next/next/no-img-element */ <img src={APP.icon} alt="" width={512} height={512} className={`${className} shadow-[0_12px_22px_-12px_rgba(90,40,5,.6)]`} />;

export function AppSection() {
  return (
    <section className={s.ground} aria-labelledby="app-title">
      <span aria-hidden className={s.cloud} />
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 py-12 sm:py-16 lg:grid-cols-[minmax(0,.82fr)_minmax(0,1.18fr)] lg:gap-6 lg:py-10 xl:[@media(min-height:760px)]:py-16">
        <div className="reveal">
          <Icon className="mb-5 size-14 rounded-[15px] sm:size-16 sm:rounded-[17px]" />
          <h2 id="app-title" className="text-[25px] font-semibold leading-[1.14] tracking-[-0.025em] text-[#211a15] sm:text-[38px]">Śrīla Gurudeva’s words, wherever you are</h2>
          <p className="mt-4 max-w-[440px] text-[14px] leading-relaxed text-[#5d534b] sm:text-[15.5px]">The Taptajīvanam app keeps his lectures, books, diary and photographs in your pocket. Save a lecture, and hear it without internet.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3"><GetApp /><Link href={APP.page} className="group inline-flex items-center gap-1.5 py-2 text-[14px] font-medium text-[#853500]">See how to install <ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link></div>
          <div className="mb-7 mt-4"><Facts /><p className="mt-0.5 text-[12.5px] text-[#6b6058]">The iPhone version comes later.</p></div>
          <Qr />
        </div>
        <AppStage />
      </div>
    </section>
  );
}

const STEPS = [
  [Download, "Download", "Touch “Download for Android” on your phone. If the browser asks, choose to keep the file."],
  [FolderOpen, "Open the file", "Touch the finished download, Taptajivanam.apk, in the notification or in your Downloads."],
  [ShieldCheck, "Allow and install", "Android asks once if your browser may install apps, because this one does not come from the Play Store. Allow it, then touch Install."],
] as const;
const INSIDE = [
  [Moon, "Sound with the screen off", "Lectures and bhajans go on while your phone rests, with controls on the lock screen."],
  [ListMusic, "Your own playlists", "Put lectures and bhajans in the order you like. They stay on your phone."],
  [CirclePlay, "Videos", "Lectures, films and glorifications from YouTube, inside the app."],
  [BookOpen, "Books and magazines", "Books, magazines, articles and compilations in one list."],
  [NotebookPen, "Devotional Diary", "Open the book, or choose a day in the small calendar."],
  [Images, "Gallery and Smṛti Bhavan", "His photographs, and the hall of remembrance."],
] as const;

export function AppPage() {
  return (
    <div className="bg-white">
      <section className={s.ground}>
        <span aria-hidden className={s.cloud} />
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 pb-10 pt-9 sm:pt-12 lg:grid-cols-[minmax(0,.82fr)_minmax(0,1.18fr)] lg:gap-6">
          <div>
            <div className="flex items-center gap-4"><Icon className="size-16 rounded-[17px] sm:size-20 sm:rounded-[21px]" /><div><h1 className="text-[25px] font-semibold leading-tight tracking-[-0.025em] text-[#211a15] sm:text-[34px]">Taptajīvanam app</h1><p className="mt-0.5 text-[13px] text-[#6b6058] sm:text-[14px]">For Android phones and tablets</p></div></div>
            <p className="mt-6 max-w-[440px] text-[14px] leading-relaxed text-[#5d534b] sm:text-[15.5px]">The lectures, books, diary and photographs of Śrī Śrīmad Gour Govinda Swāmī Gurudeva, on your phone.</p>
            <div className="mb-7 mt-6 space-y-3"><GetApp /><Facts /></div>
            <Qr />
          </div>
          <AppStage />
        </div>
      </section>

      <section id="install" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
          <h2 className="text-[21px] font-semibold tracking-[-0.02em] text-ink sm:text-[28px]">Install it in three steps</h2>
          <ol className="mt-6 grid gap-7 sm:mt-8 lg:grid-cols-3 lg:gap-10">{STEPS.map(([I, t, d], i) => (
            <li key={t} className="flex gap-4 border-t border-line pt-5 lg:block"><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#fbf0e4] text-[#853500]"><I size={18} strokeWidth={1.8} /></span><div className="lg:mt-4"><h3 className="text-[15px] font-semibold text-ink">{i + 1}. {t}</h3><p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{d}</p></div></li>))}</ol>
          <p className="mt-8 max-w-3xl text-[13px] leading-relaxed text-ink-2">Download the app only from this website. For a new version, install it the same way over the old one; your playlists and saved lectures stay.</p>
        </div>
      </section>

      <section className="border-t border-line bg-[#fdfaf6]">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
          <h2 className="text-[21px] font-semibold tracking-[-0.02em] text-ink sm:text-[28px]">What is inside</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-6 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3">{INSIDE.map(([I, t, d]) => <li key={t} className="flex gap-3.5"><I size={19} strokeWidth={1.7} className="mt-0.5 shrink-0 text-[#853500]" /><div><h3 className="text-[14.5px] font-semibold text-ink">{t}</h3><p className="mt-0.5 text-[13.5px] leading-relaxed text-ink-2">{d}</p></div></li>)}</ul>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:py-12">
          <div className="max-w-xl"><h2 className="text-[17px] font-semibold text-ink sm:text-[19px]">iPhone, iPad or computer</h2><p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">The iPhone version comes later. Until then, the WebFolio opens in any browser, can be installed from there, and keeps its text on your device.</p></div>
          <Link href="/webfolio/download" className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border border-line-strong px-5 text-[14px] font-medium text-ink transition hover:border-[#853500] hover:text-[#853500] sm:self-auto">Install the WebFolio <ArrowRight size={15} /></Link>
        </div>
      </section>
    </div>
  );
}
