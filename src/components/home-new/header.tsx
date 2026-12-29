"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu as MenuIcon, Search, X } from "lucide-react";
import { usePrefs } from "@/components/providers";
import { MENU, type Menu } from "./content";
import s from "./home.module.css";

const Groups = ({ m, onGo }: { m: Menu; onGo: () => void }) => (
  <>
    {m.groups.map((g, i) => (
      <div key={i}>
        {g.title && <p className={s.menuTitle}>{g.title}</p>}
        <ul>{g.links.map(([l, h]) => <li key={h}><Link href={h} onClick={onGo}>{l}</Link></li>)}</ul>
      </div>))}
  </>
);

export function HomeHeader() {
  const { setSearch } = usePrefs();
  const [open, setOpen] = useState<number | null>(null);
  const [sheet, setSheet] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const shut = () => { setOpen(null); setSheet(false); };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (sheet) burger.current?.focus();
      else if (open !== null) nav.current?.querySelectorAll("button")[open]?.focus();
      shut();
    };
    const out = (e: PointerEvent) => { if (!nav.current?.contains(e.target as Node)) setOpen(null); };
    window.addEventListener("keydown", key); document.addEventListener("pointerdown", out);
    return () => { window.removeEventListener("keydown", key); document.removeEventListener("pointerdown", out); };
  }, [open, sheet]);
  useEffect(() => {
    if (!sheet) return;
    document.body.style.overflow = "hidden";
    const wide = window.matchMedia("(min-width: 1000px)"); const go = () => wide.matches && setSheet(false);
    wide.addEventListener("change", go);
    return () => { document.body.style.overflow = ""; wide.removeEventListener("change", go); };
  }, [sheet]);

  return (
    <header className={s.bar}>
      <div className={`${s.wrap} ${s.barIn}`}>
        <Link href="/home-new-design" className={s.wordmark}>Taptajivanam</Link>
        <nav ref={nav} className={s.nav} aria-label="Main" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node) && e.relatedTarget) setOpen(null); }}>
          {MENU.map((m, i) => (
            <div key={m.label} className={s.navItem}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)} onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(null)}>
              <button aria-expanded={open === i} aria-controls={`hm-${i}`} onClick={(e) => setOpen(open === i && e.detail === 0 ? null : i)}>{m.label}<ChevronDown size={15} aria-hidden /></button>
              <div id={`hm-${i}`} className={s.drop} hidden={open !== i}>
                <div className={s.dropIn}>
                  <div className={s.dropCols}><Groups m={m} onGo={shut} /></div>
                  <Link href={m.all[1]} onClick={shut} className={s.dropAll}>{m.all[0]}</Link>
                </div>
              </div>
            </div>))}
        </nav>
        <div className={s.barEnd}>
          <button className={s.icon} onClick={() => { shut(); setSearch(true); }} aria-label="Search the archive"><Search size={21} strokeWidth={1.75} /></button>
          <button ref={burger} className={`${s.icon} ${s.burger}`} onClick={() => setSheet(!sheet)} aria-expanded={sheet} aria-controls="hm-sheet" aria-label={sheet ? "Close the menu" : "Open the menu"}>{sheet ? <X size={24} strokeWidth={1.75} /> : <MenuIcon size={24} strokeWidth={1.75} />}</button>
        </div>
      </div>
      <div id="hm-sheet" className={s.sheet} hidden={!sheet}>
        {MENU.map((m, i) => (
          <details key={m.label} name="hm-sheet" open={i === 0}>
            <summary>{m.label}<ChevronDown size={20} aria-hidden /></summary>
            <div className={s.sheetIn}><Groups m={m} onGo={shut} /><Link href={m.all[1]} onClick={shut} className={s.dropAll}>{m.all[0]}</Link></div>
          </details>))}
      </div>
    </header>
  );
}

export function SearchField() {
  const { setSearch } = usePrefs();
  return <button className={s.search} onClick={() => setSearch(true)}><Search size={22} strokeWidth={1.75} aria-hidden /><span>Search a word, a verse or a place</span></button>;
}
