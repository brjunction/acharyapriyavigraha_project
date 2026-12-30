/* The way on from every About page: the other pages as cards, the small pages as one quiet line. */
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const W = "mx-auto max-w-[1180px] px-5 sm:px-6";
const PAGES = [
  { href: "/about", title: "About this website", text: "Why and how this archive exists" },
  { href: "/about/founder", title: "The founder", text: "Śrīla Haladhara Swāmī Guru Mahārāja" },
  { href: "/thank-list", title: "Our Thank List", text: "Everyone who built this archive" },
  { href: "/about/contact", title: "Contact", text: "Write, call or visit" },
];
export const SMALL: [string, string][] = [["/about/mission", "Mission & principles"], ["/about/support", "Support the archive"], ["/about/suggest-correction", "Suggest a correction"], ["/about/subscribe", "Receive the magazine"], ["/about/privacy", "Privacy & terms"]];

export function More({ at }: { at: string }) {
  return (
    <nav aria-label="More about Taptajīvanam" className="border-t border-[#efe4cf] bg-[#fbf7ef]">
      <div className={`${W} py-10 sm:py-12`}>
        <ul className="grid border-[#e6d3b0] sm:grid-cols-3 sm:divide-x sm:divide-[#e6d3b0] max-sm:divide-y max-sm:divide-[#e6d3b0]">
          {PAGES.filter((p) => p.href !== at).slice(0, 3).map((p) => (
            <li key={p.href} className="sm:px-7 sm:first:pl-0 sm:last:pr-0"><Link href={p.href} className="group flex items-center justify-between gap-4 py-4 sm:py-1">
              <span><span className="block text-[15.5px] font-semibold tracking-[-0.01em] text-ink transition group-hover:text-saffron">{p.title}</span><span className="mt-0.5 block text-[13.5px] text-ink-2">{p.text}</span></span>
              <ArrowRight size={17} className="shrink-0 text-[#c08a4a] transition group-hover:translate-x-1 group-hover:text-saffron" /></Link></li>))}
        </ul>
        <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-[#e6d3b0] pt-6 text-[13.5px]">
          {SMALL.map(([h, l]) => <li key={h}><Link href={h} aria-current={h === at ? "page" : undefined} className="text-ink-2 underline-offset-4 hover:text-saffron hover:underline aria-[current]:text-saffron">{l}</Link></li>)}
        </ul>
      </div>
    </nav>
  );
}
