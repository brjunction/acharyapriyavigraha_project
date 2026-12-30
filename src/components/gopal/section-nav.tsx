"use client";
/* The names of the parts, always at hand under the top bar; the part now on the screen is marked. */
import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "./content";
import s from "./gopal.module.css";

export function SectionNav() {
  const [on, setOn] = useState(""); const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let wait = 0;
    const see = () => { wait = 0; let now = ""; for (const [id] of SECTIONS) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) now = id; } setOn(now); };
    const go = () => { if (!wait) wait = requestAnimationFrame(see); };
    see(); window.addEventListener("scroll", go, { passive: true }); return () => { window.removeEventListener("scroll", go); cancelAnimationFrame(wait); };
  }, []);
  useEffect(() => { const b = bar.current, a = b?.querySelector<HTMLElement>("[aria-current]"); if (b && a) b.scrollTo({ left: a.offsetLeft - b.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" }); }, [on]);
  return <nav aria-label="On this page" className={s.nav}><div ref={bar} className={s.navIn}>{SECTIONS.map(([id, t]) => <a key={id} href={`#${id}`} aria-current={on === id ? "true" : undefined}>{t}</a>)}</div></nav>;
}
