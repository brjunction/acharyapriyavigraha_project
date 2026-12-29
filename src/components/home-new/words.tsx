"use client";
/* The conversation and the letter, each in full in a reading window. */
import { useRef } from "react";
import { X } from "lucide-react";
import { CONVERSATION, LETTER } from "@/lib/prabhupada";
import s from "./home.module.css";

const mark = (t: string) => t.split(/«|»/).map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p));

function Reader({ label, title, children }: { label: string; title: string; children: React.ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className={s.link} onClick={() => box.current?.showModal()}>{label}</button>
      <dialog ref={box} className={s.reader} aria-label={title} onClick={(e) => e.target === e.currentTarget && box.current?.close()}>
        <div className={s.readerIn}>
          <div className={s.readerHead}><h3>{title}</h3><button className={s.icon} onClick={() => box.current?.close()} aria-label="Close"><X size={22} strokeWidth={1.75} /></button></div>
          <div className={s.readerBody}>{children}</div>
        </div>
      </dialog>
    </>
  );
}

export function PrabhupadaWords() {
  return (
    <div className={s.links}>
      <Reader label="Read the conversation" title={CONVERSATION.title}>
        <dl>{CONVERSATION.lines.map(([who, line], i) => <div key={i}><dt>{who}</dt><dd>{mark(line)}</dd></div>)}</dl>
      </Reader>
      <Reader label="Read the letter" title={LETTER.title}>
        <p>{LETTER.salutation}</p>{LETTER.paras.map((p, i) => <p key={i}>{mark(p)}</p>)}<p>{LETTER.closing.map((c) => <span key={c}>{c}<br /></span>)}</p>
      </Reader>
    </div>
  );
}
