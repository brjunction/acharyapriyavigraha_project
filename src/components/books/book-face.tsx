"use client";
import { useRef, useState } from "react";
import { picSet } from "@/lib/pic";

/** A book standing on the shelf: its cover in its own proportions (never cropped), with the first page behind it, so the
    cover can lift a little when the pointer is on it (the parent has the class "group"). */
export function BookFace({ src, title, sizes, lift = false, eager = false }: { src: string | null; title: string; sizes: string; lift?: boolean; eager?: boolean }) {
  const [ratio, setRatio] = useState(0.75); const done = useRef(false);
  const see = (i: HTMLImageElement | null) => { if (i?.complete && i.naturalWidth && !done.current) { done.current = true; const r = i.naturalWidth / i.naturalHeight; if (Math.abs(r - 0.75) > 0.01) setRatio(r); } };
  const tall = ratio < 0.75;
  return (
    <span className="flex aspect-[3/4] w-full items-end [perspective:1100px]">
      <span className="relative block" style={{ aspectRatio: ratio, [tall ? "height" : "width"]: "100%" }}>
        <span aria-hidden className="absolute inset-y-[1px] left-0 right-0 rounded-[2px_4px_4px_2px] border border-black/[0.06] bg-[#fbf7ef] shadow-[0_1px_2px_rgba(40,24,8,.1),0_18px_30px_-20px_rgba(40,24,8,.55)]" />
        <span className={`absolute inset-0 block origin-left overflow-hidden rounded-[2px_4px_4px_2px] bg-[#efe9df] shadow-[0_1px_2px_rgba(40,24,8,.14)] transition-transform duration-500 ease-[cubic-bezier(.22,.8,.24,1)] ${lift ? "motion-safe:group-hover:[transform:rotateY(-16deg)]" : ""}`}>
          {src ? /* eslint-disable-next-line @next/next/no-img-element */ <img ref={see} onLoad={(e) => see(e.currentTarget)} {...picSet(src, sizes)} alt={title} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" className="h-full w-full object-cover" />
            : <span className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#7a3a12] to-[#46200a] p-[10%] text-center text-[#f0dcb8]"><span className="h-px w-1/3 bg-[#f0dcb8]/50" /><span className="line-clamp-5 text-[13px] font-medium leading-snug">{title}</span><span className="h-px w-1/3 bg-[#f0dcb8]/50" /></span>}
          <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.26),rgba(255,255,255,.16)_2%,rgba(0,0,0,.1)_4.2%,transparent_8%)]" />
        </span>
      </span>
    </span>);
}
