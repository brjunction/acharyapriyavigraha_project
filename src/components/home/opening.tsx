"use client";
/* The sections after the hero.
   “Kṛṣṇa sent him.” — Śrīla Prabhupāda and Śrīla Gurudeva side by side, his words beside them; the conversation and the letter open in full. */
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, X } from "lucide-react";
import { CONVERSATION, LETTER } from "@/lib/prabhupada";
import { Portal } from "@/components/ui/portal";

/** True once the element has been reached. */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null); const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "0px 0px -5% 0px" });
    io.observe(el); return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}
const mark = (t: string) => t.split(/«|»/).map((p, i) => (i % 2 ? <mark key={i} className="rounded bg-[#fbecc8] px-0.5 font-medium text-ink">{p}</mark> : p));

/** The full conversation or letter, in a quiet reading window. */
function Reading({ which, onClose }: { which: "c" | "l"; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="op-fade fixed inset-0 z-[130] flex items-center justify-center bg-[#2a0d03]/45 p-3 backdrop-blur-sm sm:p-8" onClick={onClose}>
      <div className="op-rise flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-[22px] bg-[#fffdf8] shadow-[0_40px_100px_-30px_rgba(0,0,0,.6)]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 border-b border-[#efe4cf] px-6 py-4 sm:px-8">
          <div><p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-saffron">Śrīla Prabhupāda on Śrīla Gurudeva</p><p className="mt-1 text-[16px] font-semibold text-ink sm:text-[18px]">{which === "c" ? CONVERSATION.title : LETTER.title}</p></div>
          <button onClick={onClose} aria-label="Close" className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink-3 transition hover:bg-black/5 hover:text-ink"><X size={17} /></button>
        </div>
        <div className="overflow-y-auto px-6 py-6 text-[14.5px] leading-[1.8] text-ink-2 sm:px-10 sm:text-[15.5px]">
          {which === "c"
            ? <>{CONVERSATION.lines.map(([w, l], i) => <p key={i} className="mb-3"><span className={`mr-1.5 font-bold ${w === "Prabhupāda" ? "text-saffron" : "text-ink"}`}>{w}:</span>{mark(l)}</p>)}<p className="mt-5 text-[12px] text-ink-3">{CONVERSATION.speakers}</p></>
            : <><p className="text-[12px] text-ink-3">{LETTER.ref}</p><p className="mt-4 font-medium text-ink">{LETTER.salutation}</p>{LETTER.paras.map((p, i) => <p key={i} className="mt-3">{mark(p)}</p>)}<div className="mt-5 text-ink">{LETTER.closing.map((c) => <p key={c}>{c}</p>)}</div></>}
        </div>
      </div>
    </div>
  );
}

/** “Kṛṣṇa sent him.” — on white, set apart from the verse above: Śrīla Prabhupāda's words on one side, and on the other
    Śrīla Prabhupāda and Śrīla Gurudeva in two arched frames, named beneath. The conversation and the letter open in full. */
export function KrishnaSentOpening() {
  const [ref, on] = useInView<HTMLElement>();
  const [open, setOpen] = useState<"c" | "l" | null>(null);
  return (
    <section ref={ref} data-on={on ? "1" : "0"} className="op relative isolate overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#fffaf4_100%)] pb-12 pt-4 sm:pb-16 sm:pt-6">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(45%_60%_at_78%_55%,rgba(243,179,99,.14),transparent_70%)]" />
      <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="text-center lg:text-left">
          <p className="op-up inline-flex items-center gap-2 rounded-full border border-[#ecd3ae] bg-[#fff7ec] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-saffron" style={{ transitionDelay: ".05s" }}>Śrīla Prabhupāda on Śrīla Gurudeva</p>
          <h2 className="op-up mt-4 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[42px]" style={{ transitionDelay: ".12s" }}>“Kṛṣṇa sent him.”</h2>
          <p className="op-up mt-2 text-[12.5px] text-ink-3 sm:text-[13px]" style={{ transitionDelay: ".18s" }}>Room conversation · Bombay, 5 January 1977</p>
          <figure className="op-up relative mx-auto mt-7 max-w-[500px] rounded-2xl border border-[#f1e2c8] bg-white px-5 py-4 text-left shadow-[0_18px_40px_-30px_rgba(133,53,0,.5)] lg:mx-0" style={{ transitionDelay: ".26s" }}>
            <span aria-hidden className="absolute -top-3 left-5 flex size-6 items-center justify-center rounded-full bg-[#853500] text-[15px] font-bold leading-none text-[#f6d39a]">“</span>
            <blockquote className="border-l-2 border-[#e8913c] pl-4 text-[15px] font-medium leading-relaxed text-ink sm:text-[16px]">Krishna is with you and there is no need of disappointment.</blockquote>
            <figcaption className="mt-2 pl-4 text-[12px] text-ink-3">Śrīla Prabhupāda’s letter to Śrīla Gurudeva · Māyāpur, 12 February 1976</figcaption>
          </figure>
          <div className="op-up mt-7 flex flex-wrap justify-center gap-2.5 lg:justify-start" style={{ transitionDelay: ".34s" }}>
            <button onClick={() => setOpen("c")} className="group inline-flex h-10 items-center gap-2 rounded-full bg-[#853500] px-5 text-[13px] font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-[#6b2a00] hover:shadow-[0_12px_24px_-10px_rgba(133,53,0,.7)]">Read the conversation<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></button>
            <button onClick={() => setOpen("l")} className="group inline-flex h-10 items-center gap-2 rounded-full border border-[#e3cfae] bg-white px-5 text-[13px] font-semibold text-[#853500] transition duration-300 hover:-translate-y-0.5 hover:border-[#853500]">Read the letter<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></button>
          </div>
        </div>
        {/* Śrīla Prabhupāda and Śrīla Gurudeva, side by side, plain */}
        <div className="op-right mx-auto grid w-full max-w-[340px] grid-cols-2 items-end gap-2 sm:max-w-[480px] sm:gap-4" style={{ transitionDelay: ".15s" }} aria-label="Śrīla Prabhupāda and Śrīla Gurudeva">
          {([["/legacy/prabhupada.webp", "Śrī Śrīmad A.C. Bhaktivedanta Swami Prabhupāda"], ["/legacy/gurudeva.webp", "Śrī Śrīmad Gour Govinda Swāmī Gurudeva"]] as const).map(([src, alt]) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img key={src} src={src} alt={alt} className="block aspect-[4/5] w-full object-contain object-bottom [mask-image:linear-gradient(to_bottom,#000_82%,transparent)]" loading="lazy" />
          ))}
        </div>
      </div>
      {open && <Portal><Reading which={open} onClose={() => setOpen(null)} /></Portal>}
    </section>
  );
}

const VERSE = ["yair īdṛśī bhagavato gatir ātma-vāda", "ekāntato nigamibhiḥ pratipāditā naḥ", "tuṣyantv adabhra-karuṇāḥ sva-kṛtena nityaṁ", "ko nāma tat pratikaroti vinoda-pātram"];
const VERSE_TR = "How can such persons, who have rendered unlimited service by explaining the path of self-realization in relation to the Supreme Personality of Godhead, and whose explanations are given for our enlightenment with complete conviction and Vedic evidence, be repaid except by folded palms containing water for their satisfaction? Such great personalities can be satisfied only by their own activities, which are distributed amongst human society out of their unlimited mercy.";

const turn = (n: number) => Array.from({ length: n }, (_, i) => (i * 360) / n);

/** The seal of the verse, finely drawn: a wreath of lotus petals and a ring of beads turn slowly in opposite directions round a
    still disc with the number. */
function Seal() {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden className="vs-seal relative block size-[112px] sm:size-[158px] lg:size-[172px]" fill="none">
      <defs>
        <radialGradient id="vs-disc" cx=".38" cy=".3" r=".85"><stop offset="0" stopColor="#fffefa" /><stop offset=".6" stopColor="#fff3dc" /><stop offset="1" stopColor="#f8d49c" /></radialGradient>
        <linearGradient id="vs-petal" x1="0" y1="-94" x2="0" y2="-54" gradientUnits="userSpaceOnUse"><stop stopColor="#fffaf0" stopOpacity=".95" /><stop offset="1" stopColor="#ffe3b0" stopOpacity=".35" /></linearGradient>
      </defs>
      <g className="vb-mandala">
        {turn(16).map((a) => <path key={a} d="M0-56C-10-66-9-80 0-94C9-80 10-66 0-56Z" transform={`rotate(${a})`} fill="url(#vs-petal)" fillOpacity=".38" stroke="#fff6e3" strokeWidth=".9" />)}
        {turn(16).map((a) => <g key={a} transform={`rotate(${a + 11.25})`}><path d="M0-56C-7-63-6-72 0-81C6-72 7-63 0-56Z" stroke="#fff6e3" strokeWidth=".7" strokeOpacity=".8" /><circle cy="-87" r="1.3" fill="#fff6e3" /></g>)}
      </g>
      <g className="vb-mandala vs-back">{turn(48).map((a) => <circle key={a} cy="-57.5" r="1.05" fill="#fff6e3" transform={`rotate(${a})`} />)}</g>
      <circle r="52" fill="url(#vs-disc)" className="vs-disc" />
      <circle r="47.5" stroke="#c9822f" strokeOpacity=".55" strokeWidth=".8" />
      <text textAnchor="middle" y="1" fontSize="26" fontWeight="600" letterSpacing=".5" fill="#7a3206">ŚB</text>
      <path d="M-13 9.5H-3.4M3.4 9.5H13M0 7.3 2.2 9.5 0 11.7-2.2 9.5Z" stroke="#c9822f" strokeWidth=".9" />
      <text textAnchor="middle" y="27.5" fontSize="13.5" fontWeight="600" fill="#8a3a05" style={{ fontVariantNumeric: "tabular-nums" }}>4.22.47</text>
    </svg>
  );
}

/** Śrīmad-Bhāgavatam 4.22.47, a small echo of the first screen above it: the seal stands like a sun in the same sky, clouds pass
    behind it, and the sky melts into clean cream for the verse. On a phone the translation opens at a tap. */
export function VerseBand() {
  const [ref, on] = useInView<HTMLElement>(); const [open, setOpen] = useState(false);
  return (
    <section ref={ref} data-on={on ? "1" : "0"} aria-label="Śrīmad-Bhāgavatam 4.22.47" className="vs overflow-x-clip bg-white px-4 pb-9 pt-5 sm:px-10 sm:pb-12 sm:pt-7 lg:px-6">
      <div className="vs-card relative isolate mx-auto grid max-w-[1272px] overflow-hidden rounded-[22px] sm:grid-cols-[230px_minmax(0,1fr)] sm:items-center sm:rounded-[26px] lg:grid-cols-[270px_minmax(0,1fr)]">
        <div aria-hidden className="vs-sky"><span /><span /><span /></div>
        <div className="flex justify-center pb-1 pt-4 sm:py-7 sm:pr-6"><Seal /></div>
        <div className="grid px-4 pb-4 pt-3 text-center sm:py-7 sm:pl-2 sm:pr-8 sm:text-left lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:pr-10">
          <div className="lg:pr-9">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a5520f] sm:text-[11px]">Śrīmad-Bhāgavatam</p>
            <div lang="sa-Latn" className="mt-1.5 sm:mt-2.5">{VERSE.map((l) => <p key={l} className="text-[12.5px] font-semibold leading-[1.75] text-[#5c2401] min-[380px]:text-[13px] sm:text-[14.5px] sm:leading-[1.8] lg:whitespace-nowrap">{l}</p>)}</div>
          </div>
          <button type="button" aria-expanded={open} aria-controls="vs-tr" onClick={() => setOpen(!open)} className="mx-auto mt-2.5 inline-flex h-9 items-center gap-1.5 rounded-full border border-[#c2621d]/30 bg-white px-4 text-[12px] font-semibold text-[#8a3a05] transition active:scale-[.98] sm:hidden">
            Translation<ChevronDown size={14} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
          </button>
          <div id="vs-tr" data-open={open ? "1" : "0"} className="vs-tr sm:mt-4 lg:mt-0"><div>
            <p className="pb-1 pt-3 text-[13px] leading-[1.7] text-ink-2 sm:border-t sm:border-[#e9c999]/60 sm:pb-0 sm:pt-4 sm:text-[13.5px] lg:border-l lg:border-t-0 lg:py-1 lg:pl-9 lg:text-[14px] lg:leading-[1.72]">{VERSE_TR}</p>
          </div></div>
        </div>
      </div>
    </section>
  );
}
