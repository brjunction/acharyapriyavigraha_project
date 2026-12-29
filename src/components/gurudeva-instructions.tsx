"use client";
/* Śrīla Gurudeva’s three instructions (New York, July 1994), and his words on Śrīla Prabhupāda.
   The words are exactly as published; only their presentation is designed here. */
import { useEffect, useRef, useState } from "react";

const THREE: { n: string; lead: string; bold: string; rest: string }[] = [
  { n: "1", lead: "One is that", bold: "I want to preach to the preachers.", rest: "It causes me so much pain to see the devotees falling down and going away." },
  { n: "2", lead: "The second point is that", bold: "I want to show how everything is in Śrīla Prabhupāda’s books.", rest: "Those persons who are saying that Śrīla Prabhupāda only gave ABC, cause me so much pain in my heart, thus I want to make them silent." },
  { n: "3", lead: "The third thing is that", bold: "I want to show how all the tattvas, higher teachings, are in ISKCON,", rest: "so there is no need to go anywhere else." },
];

export const ON_PRABHUPADA: { title: string; text: string; place: string }[] = [
  { title: "Not just a mantra-dātā-guru", place: "Bhubaneswar, 6 November 1991", text: "Śrīla Prabhupāda is not just a mantra-dātā-guru, one who gives mantra. Rather, he is a kṛṣṇa-dātā-guru and an āśraya-dātā-guru, one who comes to give Kṛṣṇa and give shelter. He taught how to tread the devotional path leading to Vaikuṇṭha. Like a primary school teacher who catches hold of the hand of the child and teaches, “Write ‘A B C.’” Catching hold of our hand, he taught what others cannot because they do not know." },
  { title: "What nonsense!", place: "Bhubaneswar, 17 June 1992", text: "“He who says that Bhaktivedānta Swāmī only gave the ‘A, B, C’ and not higher teachings, is a fool. He is a fool. He is a great offender. I will crush his head. What nonsense! They cannot understand what Bhaktivedānta Swāmī has said. So now, they are husking the husk. Such dull-headed fellows!”" },
  { title: "Leaving the ISKCON camp?", place: "Bhubaneswar, 6 November 1991", text: "“My Guru Mahārāja was a gṛhastha, living in his home. But he got the complete mercy of Śrīla Bhaktisiddhānta and Śrīla Bhaktivinoda Ṭhākura. I will ask them, ‘Who came to the West? Who sowed the seed? Who laid the foundation of Kṛṣṇa consciousness? Who fulfilled the desire of Śrī Gaurāṅga Mahāprabhu? Śrīla Prabhupāda was specially empowered. Now you are going elsewhere, leaving the ISKCON camp? You are such fools! Thereby you have committed such an offense.’”" },
  { title: "Tolerate and co-operate!", place: "Bhubaneswar, 6 March 1993", text: "My Guru Mahārāja, Śrīla A. C. Bhaktivedānta Swami Prabhupāda, gave the same instruction. The last instruction he gave was, “Tolerate and co-operate!” So many obstructions, impediments, sufferings, pain, and unexpected things will come. Insults will come. No praise, but all blame will come to you. Tolerate, tolerate, tolerate, and co-operate. Then you will pass the test! You will get the mercy of the Lord, Mahāprabhu’s mercy, Nityānanda Prabhu’s mercy, Kṛṣṇa’s mercy. All glory will come. It may not come in this very lifetime, but it must come." },
];

/** true once the element has scrolled into view (then stays true). */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null); const [on, setOn] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.18 }); io.observe(el); return () => io.disconnect(); }, []);
  return [ref, on] as const;
}
/** Small lights rising slowly through the mission band: [left %, delay s, duration s, size px]. */
const SPARKS: [number, number, number, number][] = [[6, 0, 16, 3], [14, 5, 21, 2], [23, 9, 18, 4], [31, 2, 24, 2], [42, 12, 19, 3], [51, 6, 23, 2], [60, 1, 17, 3], [68, 10, 22, 2], [77, 4, 20, 4], [85, 8, 25, 2], [93, 3, 18, 3], [47, 15, 26, 2]];
const mask = (url: string): React.CSSProperties => ({ WebkitMask: `url(${url}) center / contain no-repeat`, mask: `url(${url}) center / contain no-repeat`, background: "currentColor" });
const Sign = ({ className = "", draw }: { className?: string; draw?: boolean }) => <span role="img" data-draw={draw === undefined ? undefined : draw ? "on" : "off"} aria-label="Signature of Śrī Śrīmad Gour Govinda Swāmī Gurudeva" className={`gi-sign block aspect-[1112/271] ${className}`} style={mask("/gurudeva-sign-mask.png")} />;

/** “There are three things that are very important to me” — a dark, quiet band with the ISKCON lotus and his signature.
 *  `intro` (optional) is a line above it, e.g. how Śrīla Guru Mahārāja serves these three instructions. */
export function ThreeThings({ intro, kicker = "Śrīla Gurudeva’s mission", bg = "#3a0f0a", glow = "#e8b872", accent = "#f3c77a" }: { intro?: string; kicker?: string; bg?: string; glow?: string; accent?: string }) {
  const [ref, on] = useInView<HTMLElement>();
  return (
    <section ref={ref} data-in={on ? "on" : "off"} className="gi-band gi-dark relative isolate overflow-hidden py-16 text-white sm:py-24" style={{ background: bg, ["--gi-accent" as any]: accent }}>
      <div aria-hidden className="gi-glow absolute left-1/2 top-[-30%] -z-10 size-[700px] -translate-x-1/2 rounded-full" style={{ background: `radial-gradient(circle, ${glow}2e, transparent 62%)` }} />
      <span aria-hidden className="gi-watermark pointer-events-none absolute left-1/2 top-[38%] -z-10 aspect-[544/322] w-[640px] max-w-none -translate-x-1/2 -translate-y-1/2 sm:w-[900px]" style={{ ...mask("/iskcon-lotus-mask.png"), color: accent }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">{SPARKS.map(([l, d, t, z], k) => <span key={k} className="gi-spark absolute bottom-[-10px] rounded-full" style={{ left: `${l}%`, width: z, height: z, background: accent, animationDuration: `${t}s`, animationDelay: `${d}s` }} />)}</div>
      <div aria-hidden className="absolute inset-0 -z-10 opacity-60" style={{ background: `radial-gradient(60% 55% at 50% 0%, ${glow}33, transparent 70%), radial-gradient(40% 40% at 90% 100%, ${glow}22, transparent 70%)` }} />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-px" style={{ background: `linear-gradient(90deg, transparent, ${accent}99, transparent)` }} />
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="text-center">
          <span aria-label="ISKCON" role="img" className="gi-in gi-lotus mx-auto block h-16 w-[76px] sm:h-20 sm:w-[95px]" style={{ ...mask("/iskcon-mask.png"), color: accent }} />
          <p className="gi-in mt-5 flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] sm:text-[12px]" style={{ color: accent, ["--d" as any]: ".15s" }}><span className="h-px w-8 sm:w-14" style={{ background: `linear-gradient(90deg, transparent, ${accent})` }} />{kicker}<span className="h-px w-8 sm:w-14" style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }} /></p>
          <h2 style={{ ["--d" as any]: ".25s" }} className="gi-in gi-shine mx-auto mt-3 max-w-[760px] font-display text-[24px] font-bold leading-tight tracking-[-0.02em] sm:text-[38px]" >There are three things that are very important to me</h2>
          {intro && <p style={{ ["--d" as any]: ".35s" }} className="gi-in mx-auto mt-4 max-w-[640px] text-[14px] leading-relaxed text-white/70 sm:text-[15px]">{intro}</p>}
        </div>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {THREE.map((t, k) => (
            <li key={t.n} style={{ ["--d" as any]: `${0.45 + k * 0.15}s` }} className="gi-in group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)] backdrop-blur-sm transition duration-500 hover:-translate-y-1.5 hover:border-white/20 sm:p-7">
              <span aria-hidden className="absolute inset-x-6 top-0 h-px opacity-70" style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }} />
              <span aria-hidden className="absolute -right-3 -top-6 text-[120px] font-black leading-none opacity-[0.07] transition group-hover:opacity-[0.12]" style={{ color: accent }}>{t.n}</span>
              <span className="gi-num relative flex size-10 items-center justify-center rounded-full text-[15px] font-bold" style={{ background: accent, color: bg, ["--ring" as any]: accent }}>{t.n}</span>
              <p className="relative mt-5 text-[13px] text-white/60">{t.lead}</p>
              <p className="relative mt-1 font-display text-[17px] font-bold leading-snug sm:text-[19.5px]" style={{ color: accent }}>{t.bold}</p>
              <p className="relative mt-3 text-[14px] leading-relaxed text-white/80">{t.rest}</p>
            </li>
          ))}
        </ol>
        <div style={{ ["--d" as any]: "1s" }} className="gi-in mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 sm:flex-row">
          <Sign className="w-[200px] sm:w-[240px]" draw={on} />
          <p className="text-[13px] text-white/60">Śrī Śrīmad Gour Govinda Swāmī Gurudeva · New York, July 1994</p>
        </div>
      </div>
    </section>
  );
}

/** Śrīla Gurudeva on Śrīla Prabhupāda: Śrīla Prabhupāda seated before a pale golden sun, the passage in large reading type
 *  beside him, and the four titles along the line he sits on. On a wide screen the passages move on by themselves;
 *  on a phone they change only when a title is touched, so the page never shifts while reading. */
export function OnPrabhupada({ kicker = "Śrīla Gurudeva on Śrīla Prabhupāda", title = "Everything is in Śrīla Prabhupāda’s books" }: { kicker?: string; title?: string }) {
  const MS = 16000;
  const [i, setI] = useState(0); const [stopped, setStopped] = useState(false); const [hover, setHover] = useState(false); const [auto, setAuto] = useState(false);
  const [ref, on] = useInView<HTMLElement>();
  useEffect(() => {
    const wide = matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const f = () => setAuto(wide.matches); f(); wide.addEventListener("change", f); return () => wide.removeEventListener("change", f);
  }, []);
  const running = auto && on && !stopped && !hover;
  useEffect(() => { if (!running) return; const t = setTimeout(() => setI((x) => (x + 1) % ON_PRABHUPADA.length), MS); return () => clearTimeout(t); }, [running, i]);
  const go = (k: number) => { setI((k + ON_PRABHUPADA.length) % ON_PRABHUPADA.length); setStopped(true); };
  const keys = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
    e.preventDefault(); const k = (i + d + ON_PRABHUPADA.length) % ON_PRABHUPADA.length; go(k); document.getElementById(`op-tab-${k}`)?.focus();
  };
  return (
    <section ref={ref} data-in={on ? "on" : "off"} aria-label={kicker} className="gi-band relative isolate overflow-hidden bg-[linear-gradient(180deg,#fffdf9_0%,#fdf5e7_100%)] pb-12 pt-14 sm:pb-16 sm:pt-20" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="mx-auto grid max-w-[1180px] grid-cols-1 px-5 sm:px-8 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-x-16">
        <header className="gi-in text-center lg:col-start-2 lg:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-saffron">{kicker}</p>
          <h2 className="mt-3 text-balance text-[25px] font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-[34px]">{title}</h2>
        </header>

        {/* Śrīla Prabhupāda, seated on the golden line */}
        <figure style={{ ["--d" as any]: ".1s" }} className="gi-in relative mx-auto mt-8 w-full max-w-[330px] self-end sm:max-w-[400px] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:max-w-none">
          <span aria-hidden className="absolute left-1/2 top-[1%] -z-10 aspect-square w-[88%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_38%,#fdeccb_0%,#f9dca9_100%)]" />
          <span aria-hidden className="absolute left-1/2 top-[1%] -z-10 aspect-square w-[88%] -translate-x-1/2 scale-[1.07] rounded-full border border-[#e8c78a]/60" />
          <span aria-hidden className="absolute inset-x-[4%] bottom-[-1%] h-[7%] rounded-[50%] bg-[#5a2c08]/35 blur-[10px]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/prabhupada-seated.webp" srcSet="/photos/prabhupada-seated-sm.webp 640w, /photos/prabhupada-seated.webp 1160w" sizes="(min-width: 1024px) 480px, (min-width: 640px) 400px, 330px" width={1160} height={1245} alt="Śrī Śrīmad A.C. Bhaktivedanta Swami Prabhupāda, seated, with his bead bag" className="relative block h-auto w-full" loading="lazy" />
        </figure>

        {/* the words. On a wide screen all four share one place, so the height stays the same as they change */}
        <div style={{ ["--d" as any]: ".2s" }} className="gi-in order-last mt-7 grid lg:order-none lg:col-start-2 lg:mt-8 lg:pb-10">
          {ON_PRABHUPADA.map((q, k) => (
            <figure key={q.title} id={`op-panel-${k}`} role="tabpanel" aria-labelledby={`op-tab-${k}`} className={`flex-col lg:col-start-1 lg:row-start-1 ${k === i ? "gi-rise flex" : "hidden lg:invisible lg:flex"}`}>
              <blockquote className="font-[family-name:var(--font-reading-serif)] text-[18px] leading-[1.65] text-ink sm:text-[21px] sm:leading-[1.62]">{q.text}</blockquote>
              <figcaption className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Sign className="w-[140px] text-saffron-ink sm:w-[160px]" draw={k === i ? on : undefined} />
                <span className="text-[12.5px] leading-relaxed text-ink-3">Śrī Śrīmad Gour Govinda Swāmī Gurudeva<br />{q.place}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="relative border-t border-[#d9a95c] pt-3 text-center text-[12.5px] text-ink-2 lg:col-start-1 lg:pt-4">Śrī Śrīmad A.C. Bhaktivedanta Swami Prabhupāda</p>
        <div role="tablist" aria-label={kicker} onKeyDown={keys} className="mt-6 grid grid-cols-2 gap-x-4 lg:col-start-2 lg:mt-0 lg:grid-cols-4 lg:gap-x-5">
          {ON_PRABHUPADA.map((x, k) => (
            <button key={x.title} id={`op-tab-${k}`} role="tab" aria-selected={k === i} aria-controls={`op-panel-${k}`} tabIndex={k === i ? 0 : -1} onClick={() => go(k)} className="group relative flex flex-col items-start justify-start border-t border-[#ecd9b6] pb-4 pt-3 text-left lg:pb-0 lg:pt-4">
              {k === i && <span key={running ? "run" : "still"} aria-hidden className="absolute left-0 top-[-1.5px] h-[2px] w-full bg-saffron" style={running ? { animation: `gi-progress ${MS}ms linear forwards` } : undefined} />}
              <span className={`block text-[13.5px] font-semibold leading-snug transition-colors ${k === i ? "text-saffron" : "text-ink-2 group-hover:text-ink"}`}>{x.title.replace(/-/g, "\u2011")}</span>
              <span className="mt-1 block text-[11.5px] tabular-nums text-ink-3">{x.place.split(", ")[1]}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
