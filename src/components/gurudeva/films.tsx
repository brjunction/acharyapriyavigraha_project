import Link from "next/link";
import { Play } from "lucide-react";
import type { Film } from "@/lib/content/films";

/** A row of films from the Videos section. Titles are shown as their channels wrote them. */
export function Films({ films }: { films: Film[] }) {
  return (
    <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{films.map((f) => (
      <Link key={f.slug} href={`/teachings/videos/${f.slug}`} className="group block min-w-0">
        <span className="relative block aspect-video overflow-hidden rounded-xl bg-band">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${f.youtube_id}/mqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
          <span className="absolute bottom-2.5 left-2.5 flex size-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition group-hover:bg-[#853500]"><Play size={15} fill="currentColor" className="ml-0.5" /></span>
        </span>
        <span className="mt-2.5 line-clamp-2 block text-[14px] font-medium leading-snug text-ink group-hover:underline">{f.title}</span>
        <span className="mt-0.5 block truncate text-[12.5px] text-ink-3">{[f.channel, f.year].filter(Boolean).join(" · ")}</span>
      </Link>))}</div>
  );
}
