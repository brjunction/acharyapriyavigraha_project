"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { rememberPlace } from "@/lib/reader-exit";
import { readerKind, type ReaderKind } from "@/lib/reader-pref";

/** One clear way in: Start reading (or Continue). Books open in Pāṭha, the page reader; scrolling instead is a choice
    inside the reader's Settings, so nobody has to decide anything before reading. */
export function BookActions({ slug, first }: { slug: string; first: string | null; canParallel?: boolean }) {
  const [last, setLast] = useState<{ href: string; title: string; index: number; total: number } | null>(null);
  const [kind, setKind] = useState<ReaderKind>("patha");
  useEffect(() => { try { setLast(JSON.parse(localStorage.getItem(`tj_last_${slug}`) || "null")); } catch {} setKind(readerKind()); }, [slug]);
  if (!first) return <span className="text-[13px] text-ink-3">The chapters of this book are being added.</span>;
  const pages = `/books/${slug}/read`;
  const cont = kind === "patha" ? pages : last?.href && !last.href.endsWith("/read") ? last.href : first;
  const start = kind === "patha" ? `${pages}?c=start` : first;
  const big = "inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-[14px] font-medium text-white transition hover:bg-saffron-deep";
  return (
    <div>
      <div className="flex flex-wrap gap-2.5 max-md:justify-center">
        {last ? <>
          <Link onClick={rememberPlace} href={cont} className={big}><BookOpen size={16} />Continue reading</Link>
          <Link onClick={rememberPlace} href={start} className="inline-flex h-11 items-center rounded-full border border-black/15 px-5 text-[13.5px] font-medium text-ink transition hover:bg-white/70">From the beginning</Link>
        </> : <Link onClick={rememberPlace} href={start} className={big}><BookOpen size={16} />Start reading</Link>}
      </div>
      {last && <p className="mt-4 flex items-center gap-2 max-md:justify-center text-[12.5px] text-ink-3"><span className="inline-block h-1 w-20 overflow-hidden rounded-full bg-black/10"><span className="block h-full bg-saffron/80" style={{ width: `${Math.round(((last.index + 1) / last.total) * 100)}%` }} /></span>{Math.round(((last.index + 1) / last.total) * 100)}% · {last.title}</p>}
      <p className="mt-3 text-[12px] text-ink-3">{kind === "patha" ? "Opens over the whole screen. Text size, fonts and colours are under Aa." : "Opens one chapter at a time, scrolling. An open book can be chosen again under Settings."}</p>
    </div>
  );
}
