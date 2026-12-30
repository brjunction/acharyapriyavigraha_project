/* Small pieces shared by the home page sections below the opening screen. */
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const W = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
export const SERIF = { fontFamily: "var(--font-reading-serif)" } as const;
export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c2621d]";

export function Title({ children, light, className = "" }: { children: React.ReactNode; light?: boolean; className?: string }) {
  return <h2 className={`text-balance text-[25px] font-semibold leading-[1.14] tracking-[-0.025em] sm:text-[32px] lg:text-[37px] ${light ? "text-white" : "text-[#1f1712]"} ${className}`}>{children}</h2>;
}

const LOOK = {
  saffron: "bg-[linear-gradient(120deg,#a8430a,#853500_55%,#5e2200)] text-white shadow-[0_14px_28px_-14px_rgba(133,53,0,.75)]",
  gold: "bg-[linear-gradient(110deg,#f3b363,#ffd48a_55%,#f3b363)] text-[#2a1206] shadow-[0_14px_30px_-14px_rgba(243,179,99,.6)]",
  line: "border border-[#853500]/30 bg-white/70 text-[#592300] hover:border-[#853500]",
  lineLight: "border border-white/30 text-white hover:border-white/70 hover:bg-white/[.06]",
};
export function Go({ href, look, children, arrow = true }: { href: string; look: keyof typeof LOOK; children: React.ReactNode; arrow?: boolean }) {
  return <Link href={href} className={`group/go inline-flex h-11 self-start sm:self-auto items-center gap-2 rounded-full px-5 text-[13.5px] font-semibold transition duration-300 hover:-translate-y-0.5 ${FOCUS} ${LOOK[look]}`}>{children}{arrow && <ArrowRight size={15} className="transition duration-300 group-hover/go:translate-x-0.5" />}</Link>;
}
