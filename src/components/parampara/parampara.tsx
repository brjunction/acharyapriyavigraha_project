import Link from "next/link";
import { ArrowRight } from "lucide-react";
import s from "./parampara.module.css";

/** The succession exactly as Śrīla Prabhupāda gives it at the end of the Introduction to Bhagavad-gītā As It Is.
    His own name, the thirty-second, is shown with his picture at the end of the line. */
const LINE = [
  "Kṛṣṇa", "Brahmā", "Nārada", "Vyāsa", "Madhva", "Padmanābha", "Nṛhari", "Mādhava", "Akṣobhya", "Jaya Tīrtha", "Jñānasindhu", "Dayānidhi", "Vidyānidhi", "Rājendra", "Jayadharma", "Puruṣottama", "Brahmaṇya Tīrtha", "Vyāsa Tīrtha", "Lakṣmīpati", "Mādhavendra Purī",
  "Īśvara Purī (Nityānanda, Advaita)", "Lord Caitanya", "Rūpa (Svarūpa, Sanātana)", "Raghunātha, Jīva", "Kṛṣṇadāsa", "Narottama", "Viśvanātha", "(Baladeva) Jagannātha", "Bhaktivinoda", "Gaurakiśora", "Bhaktisiddhānta Sarasvatī",
];
const GREAT = new Set(["Kṛṣṇa", "Lord Caitanya"]);
/** Names given in brackets stand a little quieter, as they do in the book. */
const parts = (x: string) => x.split(/(\([^)]*\))/).filter(Boolean).map((t, i) => (t.startsWith("(") ? <em key={i}>{t}</em> : <span key={i}>{t}</span>));

export function Parampara() {
  return (
    <div className="bg-white">
      <header className="bg-[linear-gradient(180deg,#fbf4e6,#fff)] px-5 pb-16 pt-12 text-center sm:pb-20 sm:pt-16">
        <h1 className="rise text-[30px] leading-[1.12] text-ink sm:text-[40px]">Guru Paramparā</h1>
        <p className="rise mx-auto mt-3 max-w-[31rem] text-[15px] leading-[1.7] text-ink-2">The disciplic succession from Lord Kṛṣṇa to Śrīla Prabhupāda, as he gives it in the Introduction to <em>Bhagavad-gītā As It Is</em>.</p>
      </header>
      <div className="mx-auto max-w-[860px] px-5 sm:px-8">
        <ol className={s.line}>
          <li aria-hidden className={s.stem}><span className={s.flow} /></li>
          {LINE.map((name, i) => { const left = i % 2 === 1; const num = <small>{i + 1}</small>; return <li key={name} className={`${s.name} ${GREAT.has(name) ? s.great : ""}`}>{!left && num}<b>{parts(name)}</b>{left && num}</li>; })}
          <li aria-hidden className="h-12 sm:h-16" />
        </ol>
      </div>
      <div className="mx-auto max-w-[980px] px-5 pb-20 sm:px-8 sm:pb-28">
        <Link href="/gurudeva/srila-prabhupada" className="group grid items-end overflow-hidden rounded-[24px] bg-[radial-gradient(90%_120%_at_78%_20%,#fff8e9,#f3dfba)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <span className="block self-center px-7 pt-8 sm:py-14 sm:pl-12">
            <span className="block text-[13px] tabular-nums text-[#a05a1c]">32</span>
            <span className="mt-1.5 block text-[23px] font-semibold leading-[1.2] tracking-[-.022em] text-saffron-ink sm:text-[29px]">A.C. Bhaktivedanta Swami Prabhupāda</span>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-saffron">Read about Śrīla Prabhupāda<ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/legacy/prabhupada.webp" alt="Śrīla Prabhupāda" width={1020} height={1062} className="mx-auto h-[270px] w-auto pt-4 sm:h-[350px] sm:pt-7" />
        </Link>
        <div aria-hidden className="ml-[6px] h-10 w-[2px] sm:mx-auto bg-[#853500]" />
        <Link href="/gurudeva/who-is-srila-gurudeva" className="group grid items-end overflow-hidden rounded-[24px] bg-[radial-gradient(80%_120%_at_24%_30%,#fff3dc,#efc98b)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/legacy/gurudeva.webp" alt="Śrīla Gurudeva" width={869} height={946} className="mx-auto h-[270px] w-auto pt-7 max-sm:order-2 sm:h-[340px] sm:pt-8" />
          <span className="block self-center px-7 pt-8 sm:py-14 sm:pr-12">
            <span className="block text-[13px] text-[#a05a1c]">Disciple of Śrīla Prabhupāda</span>
            <span className="mt-1.5 block text-[23px] font-semibold leading-[1.2] tracking-[-.022em] text-saffron-ink sm:text-[29px]">Śrī Śrīmad Gour Govinda Swāmī Gurudeva</span>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-saffron">Read about Śrīla Gurudeva<ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
          </span>
        </Link>
      </div>
    </div>
  );
}
