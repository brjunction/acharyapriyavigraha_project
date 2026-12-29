import { ArrowRight } from "lucide-react";
import { VIEWS, type Bhavan, type View } from "./model";

const TEXT: Record<View, [string, string]> = {
  "3d": ["Walk through the house", "Real rooms, with his photographs and belongings around you."],
  "2d": ["See the plan, room by room", "The same house laid flat. Quick and easy on any phone."],
  simple: ["Everything on one page", "No building. Lists and search, to find anything quickly."],
};
/** The first sight of the house, and the three ways in. */
export function Entrance({ onChoose }: { data: Bhavan; onChoose: (v: View) => void }) {
  return (
    <div className="bh-enter">
      <picture><source media="(max-width: 639px)" srcSet="/smriti/front-phone.webp" />{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/smriti/front.webp" alt="Smṛti Bhavan: a house of stone with a tower, in the manner of the temples of Odisha" fetchPriority="high" className="bh-front" /></picture>
      <div className="relative mx-auto flex h-full max-w-[1240px] flex-col justify-between px-4 sm:px-8">
        <div className="pt-9 sm:pt-[min(9vh,84px)]"><h1 className="text-[38px] font-semibold leading-[1.05] tracking-[-0.02em] !text-[#3b1505] sm:text-[56px]">Smṛti Bhavan</h1><p className="mt-3 max-w-[19rem] text-[16px] leading-relaxed text-[#54290f] sm:max-w-none sm:text-[18px]">The house of remembrance of Śrīla Gurudeva</p></div>
        <div className="pb-6 sm:pb-9"><h2 className="sr-only">Choose how to see it</h2><ul className="grid gap-2.5 sm:grid-cols-3 sm:gap-4">{VIEWS.map((v) => (
          <li key={v.id}><button onClick={() => onChoose(v.id)} className="bh-way group">
            {/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/smriti/way-${v.id}.webp`} alt="" className="h-[84px] w-[92px] shrink-0 object-cover sm:h-[118px] sm:w-[128px]" />
            <span className="min-w-0 flex-1 px-4 py-2 sm:px-5"><span className="flex items-center gap-2 text-[17px] font-semibold leading-none text-ink sm:text-[19px]">{v.name}<ArrowRight size={16} className="text-saffron transition-transform duration-300 group-hover:translate-x-1" /></span><span className="mt-2 block text-[13.5px] font-medium leading-snug text-ink sm:text-[14px]">{TEXT[v.id][0]}</span><span className="mt-1 hidden text-[12.5px] leading-snug text-ink-2 lg:block">{TEXT[v.id][1]}</span></span>
          </button></li>))}</ul></div>
      </div>
    </div>
  );
}
