import Link from "next/link";

const TABS = [["/teachings/books", "Books"], ["/teachings/magazines", "Magazines"], ["/teachings/articles", "Articles"]] as const;
/** Books, Magazines, Articles: the three ways into reading. On their own pages the names are the title itself, the open
    one dark, so the page needs no second title. On the pages inside them they are a small line above the title. */
export function ReadTabs({ at, small }: { at: string; small?: boolean }) {
  return <nav aria-label="Read" className={`flex items-baseline whitespace-nowrap ${small ? "gap-5 text-[13px]" : "gap-5 text-[21px] font-semibold leading-tight tracking-[-0.018em] sm:gap-8 sm:text-[26px]"}`}>{TABS.map(([h, l]) => { const on = at === h || at.startsWith(`${h}/`); const look = on ? "text-ink" : "text-[#a5a09a] transition-colors duration-200 hover:text-saffron";
    return on && !small ? <h1 key={h} aria-current="page" className="text-[length:inherit] font-[inherit] leading-[inherit] tracking-[inherit] text-ink">{l}</h1> : <Link key={h} href={h} aria-current={on ? "true" : undefined} className={`${look} ${small && on ? "font-medium" : ""}`}>{l}</Link>; })}</nav>;
}
/** The top of the reading pages: the three names, then a line about the page and its numbers. */
export function WritingsHeader({ at, title, intro, stats, crumbs = [] }: { at: string; title: string; intro: string; stats: string[]; crumbs?: [string, string][] }) {
  const own = !crumbs.length && TABS.some(([h, l]) => h === at && l === title);
  return (
    <div className="bg-white">
      <div className={`mx-auto max-w-[1240px] px-4 sm:px-6 ${own ? "pb-1 pt-8 sm:pt-10" : "pb-1 pt-6"}`}>
        <ReadTabs at={at} small={!own} />
        <div className={`flex flex-wrap items-end justify-between gap-x-8 gap-y-2 ${own ? "mt-2.5" : "mt-4"}`}>
          <div>{!own && <h1 className="mb-1 text-[24px] leading-tight text-ink sm:text-[26px]">{title}</h1>}<p className="max-w-2xl text-[13.5px] leading-relaxed text-ink-2">{intro}</p></div>
          {stats.length > 0 && <p className="text-[12.5px] text-ink-3">{stats.join(" · ")}</p>}
        </div>
      </div>
    </div>
  );
}
/** A round photo for an author, or their initials. */
export function Avatar({ name, photo, size = 36 }: { name: string; photo?: string | null; size?: number }) {
  const ini = name.replace(/^(Śrī|Śrīla|Śrīmad|His|Her|HH|HG)\s+/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("");
  return photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={photo} alt="" className="shrink-0 rounded-full border border-line object-cover object-top" style={{ width: size, height: size }} /> : <span className="flex shrink-0 items-center justify-center rounded-full bg-band font-medium text-ink-2" style={{ width: size, height: size, fontSize: size * 0.36 }}>{ini}</span>;
}
