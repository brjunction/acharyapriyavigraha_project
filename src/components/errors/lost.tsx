import { Search, Headphones, BookOpen, Network, UserRound, ArrowRight } from "lucide-react";
import Link from "next/link";
import { SwanMark } from "@/components/logo";
import { Rows } from "@/components/hub/door";

/** A calm page for “not found” and “something went wrong”, with a search box and the main ways in. */
export function Lost({ code, title, text, action }: { code: string; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="bg-[linear-gradient(180deg,#fbf4e6,#fff_420px)]">
      <div className="tl-fade mx-auto max-w-[760px] px-5 pb-24 pt-14 text-center sm:pt-20">
        <SwanMark className="mx-auto h-[58px] w-auto text-saffron sm:h-[68px]" />
        <h1 className="mt-7 text-[28px] leading-tight text-ink sm:text-[36px]">{title}</h1>
        <p className="mx-auto mt-3 max-w-[30rem] text-[15px] leading-[1.7] text-ink-2">{text}</p>
        <form action="/search" role="search" className="relative mx-auto mt-8 w-full max-w-[460px]"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" /><input name="q" aria-label="Search the archive" placeholder="Search the archive" className="h-12 w-full rounded-full border border-[#e2d3b6] bg-white pl-11 pr-14 text-[14.5px] shadow-[0_16px_34px_-26px_rgba(80,35,5,.55)] transition focus:border-saffron/60" /><button aria-label="Search" className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-saffron text-white transition hover:bg-saffron-deep"><ArrowRight size={16} /></button></form>
        {action}
        <div className="mt-12 text-left"><Rows items={[
          { href: "/gurudeva", label: "Śrīla Gurudeva", desc: "His life, his diary, his photographs", icon: UserRound }, { href: "/teachings/audio", label: "Lectures", desc: "Hear him speak", icon: Headphones },
          { href: "/teachings/books", label: "Books", desc: "Read online", icon: BookOpen }, { href: "/tattva", label: "Tattva", desc: "His teachings by subject", icon: Network },
        ]} /></div>
        <p className="mt-8 text-[13px] text-ink-3"><Link href="/" className="underline-offset-4 hover:text-saffron hover:underline">Go to the home page</Link>{/\d/.test(code) && <><span className="mx-2">·</span>{code}</>}</p>
      </div>
    </div>
  );
}
