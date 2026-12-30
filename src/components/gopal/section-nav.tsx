"use client";
/* A quiet index at the left edge of wide screens: short lines, one for each part. The names appear when the pointer comes near,
   or by keyboard. It is not there on the first screen, nor on tablets and phones. */
import { useEffect, useState } from "react";
import { SECTIONS } from "./content";
import s from "./gopal.module.css";

const DARK = ["night", "darsana"];
export function SectionNav() {
  const [on, setOn] = useState(""); const [dark, setDark] = useState(false);
  useEffect(() => {
    let wait = 0;
    const see = () => { wait = 0; let now = ""; const h = window.innerHeight;
      for (const [id] of SECTIONS) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < h * 0.45) now = id; }
      setOn(now); setDark([...DARK, "nama"].some((id) => { const r = document.getElementById(id)?.getBoundingClientRect(); return r && r.top < h / 2 && r.bottom > h / 2; })); };
    const go = () => { if (!wait) wait = requestAnimationFrame(see); };
    see(); window.addEventListener("scroll", go, { passive: true }); return () => { window.removeEventListener("scroll", go); cancelAnimationFrame(wait); };
  }, []);
  return <nav aria-label="On this page" className={`${s.index} ${on ? s.indexOn : ""} ${dark ? s.indexDark : ""}`}>{SECTIONS.map(([id, t]) => <a key={id} href={`#${id}`} aria-current={on === id ? "true" : undefined}><i /><span>{t}</span></a>)}</nav>;
}
