"use client";
/* Home page: Śrī Gopāl Jiu, his beloved Deity. He stands among flowers before a fan of peacock feathers; each feather holds one part of His story.
   Words and facts: "Gopal Jiu, the Beloved Deity of Srila Gour Govinda Swami", as on His own page. */
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { FOCUS, Go, SERIF, Title, W } from "./ui";
import { usePick } from "./use-pick";
import s from "./parts.module.css";

const PAGE = "/gurudeva/radha-gopal-jiu";
const STORY: [string, string, string][] = [
  ["#journey", "He came from Vṛndāvana", "More than 250 years ago a Vaiṣṇava carried Him on foot, in a cloth bag, all the way to Purī."],
  ["#family", "He lived with the Giri family", "In a temple of mud walls in Gaḍeigiri, served with kīrtana from father to son."],
  ["#life", "He was Śrīla Gurudeva’s life", "As a boy he cleaned Gopāl’s temple, picked flowers for Him and made His garlands."],
  ["#night", "He spoke in dreams", "The two dreams by which Gopāl came into the care of Śrīla Gurudeva."],
  ["#temple", "His temple", "Where Śrī Śrī Rādhā-Gopāl Jiu are worshiped today."],
  ["#darsana", "His darśana", "Photographs of Śrī Gopāl Jiu, to see large."],
  ["#festivals", "His festivals", "From Vasanta-pañcamī on, the days that are kept for Him through the year."],
];
const N = STORY.length, STEP = 26, turn = (i: number) => (i - (N - 1) / 2) * STEP;

/* one feather, drawn once: barbs that leave the stem and bend upward, and the eye at its end */
const f = (n: number) => n.toFixed(1);
const wide = (t: number) => 7 + 44 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.78)) ** 1.25;
const barbs = (k: number) => { let d = ""; for (let i = 0; i < 58; i++) { const t = i / 57, y = -58 - t * 268, w = wide(t) * (i % 3 === k ? 1 : 0.9); for (const m of [-1, 1]) d += `M0 ${f(y)}Q${f(m * w * 0.55)} ${f(y - 8)} ${f(m * w)} ${f(y - 30 - t * 16)}`; } return d; };
const CROWN = (() => { let d = ""; for (let a = -118; a <= 118; a += 4) { const r = a * Math.PI / 180, q = 56 + (Math.abs(a) % 8 ? 0 : 5); d += `M${f(26 * Math.sin(r))} ${f(-330 - 30 * Math.cos(r))}L${f(q * 0.86 * Math.sin(r))} ${f(-332 - q * Math.cos(r))}`; } return d; })();
const BARBS = barbs(0);

function Feather() {
  return (
    <defs>
      <linearGradient id="gf-barb" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-50" y2="-390"><stop offset="0" stopColor="#c9a24a" /><stop offset=".3" stopColor="#5fa06a" /><stop offset=".68" stopColor="#1f8f7f" /><stop offset="1" stopColor="#b98f35" /></linearGradient>
      <radialGradient id="gf-gold"><stop offset=".5" stopColor="#8fae3c" /><stop offset="1" stopColor="#d2a544" /></radialGradient>
      <radialGradient id="gf-teal" cy=".6"><stop offset="0" stopColor="#0f8f9d" /><stop offset="1" stopColor="#36bdb4" /></radialGradient>
      <linearGradient id="gf-blue" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2b3f9e" /><stop offset="1" stopColor="#121a52" /></linearGradient>
      <g id="gf">
        <path d={BARBS} fill="none" stroke="url(#gf-barb)" strokeWidth="1.15" strokeLinecap="round" />
        <path d={CROWN} fill="none" stroke="url(#gf-barb)" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M0 0C1 -120 1 -220 0 -318" fill="none" stroke="#e8d49a" strokeWidth="2.2" /><path d="M0 0C1 -120 1 -220 0 -318" fill="none" stroke="#a37a2b" strokeWidth=".7" />
        <path d="M0 -288C27 -296 40 -322 36 -346C32 -368 16 -380 0 -380C-16 -380 -32 -368 -36 -346C-40 -322 -27 -296 0 -288Z" fill="url(#gf-gold)" />
        <ellipse cy="-338" rx="27" ry="33" fill="#a85c1c" /><ellipse cy="-337" rx="22.5" ry="27.5" fill="url(#gf-teal)" />
        <path d="M0 -318C11 -318 16 -327 15 -337C14 -347 6 -352 0 -344C-6 -352 -14 -347 -15 -337C-16 -327 -11 -318 0 -318Z" fill="url(#gf-blue)" />
        <ellipse cx="-13" cy="-352" rx="5" ry="3" transform="rotate(-38 -13 -352)" fill="#fff" fillOpacity=".35" />
      </g>
    </defs>
  );
}

export function GopalHome() {
  const { at, pick } = usePick(N, 0); const [to, title, text] = STORY[at];
  return (
    <section aria-labelledby="gopal-title" className={s.grove}>
      <span aria-hidden className={s.cloud} />
      <div className={`${W} grid items-center gap-x-8 gap-y-6 py-14 sm:py-16 lg:grid-cols-[minmax(0,.78fr)_minmax(0,1.22fr)] lg:py-12`}>
        <div data-from="left" className="reveal">
          <p className="text-[14px] font-medium text-[#0f6f68] sm:text-[15px]">His beloved Deity</p>
          <Title className="mt-1.5"><span id="gopal-title">Śrī Gopāl Jiu</span></Title>
          <blockquote className="mt-5 max-w-[430px]">
            <p className="text-pretty text-[20px] leading-[1.48] text-[#2a1c12] sm:text-[24px]" style={SERIF}>“From my boyhood this deity has occupied my heart. Everywhere I look I am seeing Him.”</p>
            <footer className="mt-3 text-[13px] leading-relaxed text-[#6b5a4c]">Śrīla Gurudeva, Gaḍeigiri, 18 March 1991</footer>
          </blockquote>
          <div className="mt-8 hidden lg:flex"><Go href={PAGE} look="saffron">His darśana and story</Go></div>
        </div>
        <div className="reveal">
          <div className={s.fan}>
            <svg aria-hidden viewBox="-400 -338 800 506" className="absolute inset-0 size-full overflow-visible">
              <Feather />
              {Array.from({ length: N - 1 }, (_, i) => <g key={i} transform={`translate(0 76) rotate(${turn(i) + STEP / 2}) scale(.86)`}><g className={s.plume} style={{ transitionDelay: `${i * 60}ms`, opacity: 0.8 }}><use href="#gf" /></g></g>)}
              {STORY.map(([k], i) => <g key={k} transform={`translate(0 76) rotate(${turn(i)})`} onPointerEnter={(e) => { if (e.pointerType === "mouse") pick(i); }} onClick={() => pick(i)} className="cursor-pointer"><g className={s.plume} style={{ transitionDelay: `${260 + i * 70}ms` }}><g className={s.plumeIn} data-on={i === at || undefined}><path d="M-34 -120L-46 -390H46L34 -120Z" fill="transparent" /><use href="#gf" /></g></g></g>)}
            </svg>
            <Link href={PAGE} tabIndex={-1} aria-hidden className={s.gopal}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/photos/gopal-jiu-cut.webp" width={957} height={1052} alt="Śrī Gopāl Jiu, standing among marigolds" loading="lazy" />
            </Link>
          </div>
          <div className={s.plaque}>
            <button type="button" aria-label="Before" onClick={() => pick(at - 1)} className={`${s.step} ${FOCUS}`}><ChevronLeft size={19} /></button>
            <Link key={to} href={PAGE + to} className={`group ${s.turn} ${FOCUS} min-w-0 flex-1 text-center`}><b className="inline-flex items-center gap-1.5 text-[15.5px] font-semibold tracking-[-0.01em] text-[#0b5a55] sm:text-[17px]">{title}<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></b><span className="mt-1 block text-balance text-[13px] leading-[1.5] text-[#5d534b] sm:text-[14px]">{text}</span></Link>
            <button type="button" aria-label="Next" onClick={() => pick(at + 1)} className={`${s.step} ${FOCUS}`}><ChevronRight size={19} /></button>
          </div>
        </div>
        <div className="flex lg:hidden"><Go href={PAGE} look="saffron">His darśana and story</Go></div>
      </div>
    </section>
  );
}
