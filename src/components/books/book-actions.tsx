"use client";
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { lastOf, pctOf, type Last } from "@/lib/reader-pref";
import { OpenBook } from "./open-link";

/** One clear way in: Start reading, or Continue. */
export function BookActions({ slug, first, cover }: { slug: string; first: string | null; cover?: string | null }) {
  const [last, setLast] = useState<Last | null>(null); useEffect(() => setLast(lastOf(slug)), [slug]);
  if (!first) return <span className="text-[13px] text-ink-3">The chapters of this book are being added.</span>;
  const big = "inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-[14px] font-medium text-white transition hover:bg-saffron-deep";
  return (
    <div>
      <div className="flex flex-wrap gap-2.5 max-md:justify-center">
        <OpenBook slug={slug} href={first} cover={cover} className={big}><BookOpen size={16} />{last ? "Continue reading" : "Start reading"}</OpenBook>
        {last && <OpenBook slug={slug} href={first} cover={cover} fresh className="inline-flex h-11 items-center rounded-full border border-black/15 px-5 text-[13.5px] font-medium text-ink transition hover:bg-white/70">From the beginning</OpenBook>}
      </div>
      {last && <p className="mt-4 flex items-center gap-2 text-[12.5px] text-ink-3 max-md:justify-center"><span className="inline-block h-1 w-20 overflow-hidden rounded-full bg-black/10"><span className="block h-full bg-saffron/80" style={{ width: `${pctOf(last)}%` }} /></span>{pctOf(last)}% · {last.title}</p>}
    </div>);
}
