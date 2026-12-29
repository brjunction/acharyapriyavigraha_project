"use client";
/* Real screens of the app on a turning row of phones, with the app's own kind of bar below.
   It turns through every screen once, by itself, while it is in view; any touch hands it over to the visitor. */
import { useEffect, useRef, useState } from "react";
import { Home, Headphones, BookOpen, NotebookPen, Flower2, Images, type LucideIcon } from "lucide-react";
import s from "./app.module.css";

const SCREENS: { key: string; label: string; Icon: LucideIcon; say: string; alt: string; glow: string }[] = [
  { key: "home", label: "Home", Icon: Home, say: "Listen, watch or read, one touch away.", alt: "The app’s home screen, with Śrīla Gurudeva speaking", glow: "#cfe4f7" },
  { key: "listen", label: "Listen", Icon: Headphones, say: "Lectures and bhajans, with your own playlists. The sound goes on when the screen is off.", alt: "A lecture in the app’s player", glow: "#e7b48f" },
  { key: "read", label: "Read", Icon: BookOpen, say: "His books, magazines and articles, in one place.", alt: "Books in the app", glow: "#f1dca6" },
  { key: "diary", label: "Diary", Icon: NotebookPen, say: "His Devotional Diary, a closed book until you open it.", alt: "The closed Devotional Diary, with Gopāl Jiu on its cover", glow: "#eeb3a3" },
  { key: "smriti", label: "Smṛti Bhavan", Icon: Flower2, say: "A quiet hall of remembrance, to walk through slowly.", alt: "Smṛti Bhavan in the app, with a framed photograph of Śrīla Gurudeva", glow: "#dcc08a" },
  { key: "gallery", label: "Gallery", Icon: Images, say: "More than two hundred photographs, to see and to keep.", alt: "The gallery of photographs in the app", glow: "#f3c3a8" },
];
const N = SCREENS.length;

export function AppStage() {
  const [at, setAt] = useState(0); const [touched, setTouched] = useState(false);
  const box = useRef<HTMLDivElement>(null); const down = useRef<number | null>(null); const dragged = useRef(false); const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (i: number) => { setTouched(true); setAt((i + N) % N); };

  useEffect(() => {
    const el = box.current; if (!el || touched || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false, over = false, left = N;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.55 }); io.observe(el);
    const enter = () => { over = true; }, leave = () => { over = false; };
    el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
    const t = setInterval(() => { if (!seen || over || document.hidden) return; setAt((a) => (a + 1) % N); if (--left === 0) clearInterval(t); }, 3800);
    return () => { clearInterval(t); io.disconnect(); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); };
  }, [touched]);

  const key = (e: React.KeyboardEvent) => {
    const to = e.key === "ArrowRight" ? at + 1 : e.key === "ArrowLeft" ? at - 1 : e.key === "Home" ? 0 : e.key === "End" ? N - 1 : null;
    if (to === null) return; e.preventDefault(); go(to); tabs.current[(to + N) % N]?.focus();
  };
  return (
    <div ref={box} className="min-w-0">
      <div className={s.stage}
        onPointerDown={(e) => { down.current = e.clientX; dragged.current = false; }}
        onPointerUp={(e) => { const x = down.current; down.current = null; if (x === null) return; const dx = e.clientX - x; if (Math.abs(dx) > 36) { dragged.current = true; go(at + (dx < 0 ? 1 : -1)); } }}
        onPointerCancel={() => { down.current = null; }}>
        {SCREENS.map((x, i) => <span key={x.key} aria-hidden className={s.glow} data-on={i === at ? 1 : 0} style={{ background: `radial-gradient(closest-side, ${x.glow}, transparent)` }} />)}
        {SCREENS.map((x, i) => {
          const d = ((i - at + N + N / 2) % N) - N / 2;
          return (
            <div key={x.key} className={s.phone} data-d={d} id={`app-${x.key}`} role="tabpanel" aria-label={x.label} aria-hidden={d !== 0} onClick={() => { if (dragged.current) { dragged.current = false; return; } if (d) go(i); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/app/${x.key}.webp`} alt={x.alt} width={600} height={1298} loading="lazy" draggable={false} />
            </div>);
        })}
      </div>
      <div className={s.tabs} role="tablist" aria-label="Screens of the app" onKeyDown={key}>
        {SCREENS.map(({ key: k, label, Icon }, i) => <button key={k} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" aria-selected={i === at} aria-controls={`app-${k}`} aria-label={label} title={label} tabIndex={i === at ? 0 : -1} onClick={() => go(i)} className={s.tab}><Icon size={17} strokeWidth={1.8} /><span><b>{label}</b></span></button>)}
      </div>
      <p key={at} className={`${s.say} mx-auto mt-3 min-h-[40px] max-w-[400px] px-4 text-center text-[13px] leading-[20px] text-[#5d534b]`}>{SCREENS[at].say}</p>
    </div>
  );
}
