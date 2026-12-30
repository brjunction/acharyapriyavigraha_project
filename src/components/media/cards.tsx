"use client";
/* One video's card and a plain grid of them, for every page that shows videos. */
import Link from "next/link";
import type { VCard } from "@/lib/video-home";
import { watchHref } from "@/lib/video-layouts";
import { Still, when } from "./still";
import css from "./videos.module.css";

export const T = "mt-2.5 line-clamp-2 text-[14px] font-medium leading-[1.4] text-ink transition-colors group-hover:text-[var(--acc,#853500)]";
export function VideoCard({ v, q, className = "" }: { v: VCard; q?: string; className?: string }) {
  return (
    <Link href={watchHref(v, q)} className={`group block min-w-0 ${className}`}>
      <Still v={v} />
      <h3 className={T}>{v.title}</h3>
      {v.date && <p className="mt-0.5 text-[12.5px] text-ink-3">{when(v.date)}</p>}
    </Link>
  );
}
export function Tiles({ items, q, mobileMax }: { items: VCard[]; q?: string; mobileMax?: number }) {
  return <div className={`${css.in} grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5`}>{items.map((v, k) => <VideoCard key={v.slug} v={v} q={q} className={`${mobileMax && k >= mobileMax ? "max-sm:hidden" : ""} ${mobileMax && k >= 8 ? "max-xl:hidden" : ""}`} />)}</div>;
}
