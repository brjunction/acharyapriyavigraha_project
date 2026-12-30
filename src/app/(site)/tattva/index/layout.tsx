import Link from "next/link";
import { topics } from "@/lib/content/topics";
import { Finder } from "@/components/tattva/finder";
import { FOCUS, W, findable } from "@/components/tattva/parts";
import c from "@/components/tattva/tattva.module.css";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const all = await topics();
  return (
    <div className="bg-white">
      <div className={c.ground}><div className={`${W} relative z-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5`}>
        <Link href="/tattva" className={`text-[15px] font-semibold tracking-[-0.01em] text-[#1a1a1a] hover:text-[#853500] ${FOCUS}`}>Tattva</Link>
        <div className="w-full sm:w-[340px]"><Finder topics={findable(all)} /></div>
      </div></div>
      <div className={`${W} pb-20 pt-6`}>{children}</div>
    </div>);
}
