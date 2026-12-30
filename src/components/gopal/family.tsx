"use client";
/* The Giri family on one thread: a name is chosen and its story opens beside it (on phones, beneath it). */
import { useState } from "react";
import { KEEPERS, type Keeper } from "./content";
import s from "./gopal.module.css";

const Story = ({ k }: { k: Keeper }) => (
  <div className={`${s.story} ${k.img ? "" : s.storyBare}`}>
    {k.img && <figure className={k.h! > k.w! ? s.tall : (k.w! < 500 ? s.small : "")}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={k.img} width={k.w} height={k.h} alt={k.alt || ""} loading="lazy" /><figcaption>{k.alt}</figcaption></figure>}
    <div><h3>{k.name}</h3><p className={s.years}>{k.years}</p><p>{k.text}</p>{k.quote && <blockquote>“{k.quote}”</blockquote>}</div>
  </div>);

export function Family() {
  const [at, setAt] = useState(1); const [open, setOpen] = useState(true);
  const move = (e: React.KeyboardEvent) => { const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0; if (!d) return; e.preventDefault(); const n = (at + d + KEEPERS.length) % KEEPERS.length; setAt(n); setOpen(true); document.getElementById(`gj-k${n}`)?.focus(); };
  return (
    <div className={s.family}>
      <div className={s.thread} onKeyDown={move} style={{ "--at": at } as React.CSSProperties}>
        {KEEPERS.map((k, i) => { const on = i === at; return <div key={k.name} className={on ? s.kOn : i < at ? s.kPast : ""}>
          <button id={`gj-k${i}`} aria-expanded={on && open} onClick={() => { setOpen(on ? !open || window.innerWidth >= 900 : true); setAt(i); }}><span className={s.bead} /><span className={s.kName}>{k.name}</span><span className={s.kYears}>{k.years}</span></button>
          <div className={s.inline} data-open={on && open}><div>{on && <Story k={k} />}</div></div>
        </div>; })}
      </div>
      <div className={s.panel} aria-live="polite"><div key={at} className={s.fade}><Story k={KEEPERS[at]} /></div></div>
    </div>
  );
}
