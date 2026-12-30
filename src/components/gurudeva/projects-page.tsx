import Link from "next/link";
import { ArrowRight, Images, Landmark, MapPin } from "lucide-react";
import { COLLECTIONS, coverOf, type Item } from "@/lib/archive/config";
import { listItems } from "@/lib/archive/server";
import { Cards } from "@/components/archive/views";
import { PlacePhoto } from "./place-photo";

const count = (n: number) => `${n} photograph${n === 1 ? "" : "s"}`;

/** A place with its picture. The first one is wide; every picture keeps its own calm crop. */
function Place({ i, wide, first }: { i: Item; wide?: boolean; first?: boolean }) {
  const n = i.images?.length || 0; const src = coverOf(i)!;
  return (
    <Link href={`/gurudeva/${i.slug}`} className={`group block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="relative block overflow-hidden rounded-xl bg-band">
        <PlacePhoto src={src} alt={i.title} first={first} sizes={wide ? "(min-width: 1180px) 1132px, 100vw" : "(min-width: 1180px) 552px, (min-width: 640px) 50vw, 100vw"} className={`w-full object-cover object-[50%_8%] transition duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transform-none ${wide ? "aspect-[16/10] sm:aspect-[21/10]" : "aspect-[16/10]"}`} />
        {n > 1 && <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[11.5px] font-medium text-white backdrop-blur-sm"><Images size={12} />{count(n)}</span>}
      </span>
      <span className="mt-3.5 flex items-start justify-between gap-4"><span className="min-w-0">
        <span className="block text-[17px] font-semibold leading-snug tracking-[-0.015em] text-ink group-hover:text-saffron">{i.title}</span>
        {i.subtitle && <span className="mt-0.5 block text-[13.5px] font-medium text-saffron">{i.subtitle}</span>}
        {i.summary && <span className="jt mt-1.5 block max-w-[38rem] text-[14px] leading-relaxed text-ink-2">{i.summary}</span>}</span>
        <ArrowRight size={17} className="mt-1 shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-saffron" /></span>
    </Link>
  );
}

/** Projects: the temples and goshala of Śrīla Gurudeva on one page. A place moves up among the pictures by itself as soon
    as a photo of it is added in the Studio (Temples & goshala). */
export async function ProjectsPage() {
  const [places, more] = await Promise.all([listItems("centres"), listItems("projects")]);
  const seen = places.filter((x) => coverOf(x)); const rest = places.filter((x) => !coverOf(x));
  return (
    <div className="bg-white"><div className="mx-auto max-w-[1180px] px-4 pb-20 pt-6 sm:px-6">
      <h1 className="mt-4 text-[26px] leading-tight text-ink sm:text-[32px]">Projects</h1>
      <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-ink-2">{COLLECTIONS.centres.intro}</p>
      {seen.length > 0 && <div className="mt-8 grid gap-x-7 gap-y-11 sm:grid-cols-2">{seen.map((i, k) => <Place key={i.id} i={i} first={k === 0} wide={k === 0 && seen.length % 2 === 1} />)}</div>}
      {rest.length > 0 && <ul className={`grid gap-x-7 sm:grid-cols-2 ${seen.length ? "mt-14" : "mt-8"}`}>{rest.map((i) => (
        <li key={i.id} className="border-t border-line"><Link href={`/gurudeva/${i.slug}`} className="group flex h-full items-start gap-4 py-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#eadcc0] bg-[#fbf7ef] text-saffron"><Landmark size={18} strokeWidth={1.6} /></span>
          <span className="min-w-0 flex-1"><span className="block text-[15.5px] font-semibold text-ink group-hover:text-saffron">{i.title}</span>
            <span className="jt mt-0.5 block text-[14px] leading-relaxed text-ink-2">{i.summary || "Its story and photographs are being gathered."}</span>
            {i.region && <span className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-ink-3"><MapPin size={13} className="shrink-0" />{i.region}</span>}</span>
          <ArrowRight size={16} className="mt-1 shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-saffron" /></Link></li>))}</ul>}
      {more.length > 0 && <section className="mt-16"><h2 className="mb-5 text-[20px] text-ink">More projects</h2><Cards c={COLLECTIONS.projects} items={more} /></section>}
    </div></div>
  );
}
