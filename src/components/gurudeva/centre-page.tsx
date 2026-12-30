import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink, Landmark, MapPin } from "lucide-react";
import { coverOf, thumb } from "@/lib/archive/config";
import { getItem, listItems } from "@/lib/archive/server";
import { Render } from "@/components/cms/doc";
import { Gallery } from "@/components/archive/gallery";
import { pic } from "@/lib/pic";
import { PlacePhoto } from "./place-photo";

/** One temple or goshala: its picture, its article, its photographs, and the way to the others. All of it is written in
    the Studio (Temples & goshala). */
export async function CentrePage({ slug }: { slug: string }) {
  const [i, all] = await Promise.all([getItem("centres", slug), listItems("centres")]); if (!i) notFound();
  const cover = coverOf(i); const others = all.filter((x) => x.slug !== slug); const photos = i.images || []; const shown = photos.find((x) => x.url === cover); const said = shown?.caption;
  return (
    <div className="bg-white">
      <section className="border-b border-[#efe4cf] bg-[#fbf6ec]"><div className={`mx-auto grid max-w-[1180px] items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 ${cover ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14" : ""}`}>
        <div className="max-w-2xl"><h1 className="text-[29px] leading-[1.12] text-ink sm:text-[40px]">{i.title}</h1>
          {i.subtitle && <p className="mt-2.5 text-[16px] font-medium text-saffron sm:text-[18px]">{i.subtitle}</p>}
          <p className="mt-4 text-[15.5px] leading-relaxed text-ink-2 sm:text-[16.5px]">{i.summary || "The story of this place is being written, and its photographs are being gathered."}</p>
          {i.region && <p className="mt-5 flex items-start gap-2 text-[13.5px] leading-relaxed text-ink-2"><MapPin size={16} className="mt-0.5 shrink-0 text-saffron" /><span>{i.region}<a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${i.title}, ${i.region}`)}`} target="_blank" rel="noreferrer" className="ml-2 whitespace-nowrap font-medium text-saffron underline-offset-2 hover:underline">Open in Maps</a></span></p>}</div>
        {cover && <figure><PlacePhoto src={cover} alt={said || i.title} first w={shown?.w} h={shown?.h} sizes="(min-width: 1180px) 570px, (min-width: 1024px) 50vw, 100vw" className="h-auto max-h-[500px] w-full rounded-xl object-cover shadow-[0_30px_50px_-34px_rgba(70,30,5,.7)]" />{said && <figcaption className="mt-3 text-[13px] text-ink-2">{said}</figcaption>}</figure>}
      </div></section>
      <div className="mx-auto grid max-w-[1180px] gap-x-16 gap-y-12 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          {i.body?.length > 0 && <article className="reading max-w-[46rem] [&>*:first-child]:!mt-0 [&>*:first-child>*:first-child]:!mt-0"><Render doc={i.body} /></article>}
          <section className={i.body?.length ? "mt-14" : ""}><h2 className="mb-4 text-[20px] text-ink">Photographs</h2>
            {photos.some((x) => x.url !== cover) ? <Gallery images={photos} masonry about={{ title: i.title, place: i.title }} /> : <p className="max-w-[46rem] rounded-xl bg-[#fbf7ef] px-5 py-6 text-[14.5px] leading-relaxed text-ink-2">{photos.length ? "More photographs" : "Photographs"} of {i.title} are being gathered. If you have some, please <Link href="/about/contact" className="font-medium text-saffron underline-offset-2 hover:underline">send them to us</Link>.</p>}</section>
        </div>
        <aside className="space-y-10 lg:sticky lg:top-24 lg:self-start">
          {i.links?.length > 0 && <div><h2 className="mb-2 text-[14px] font-semibold text-ink">See also</h2><ul className="border-t border-line">{i.links.map((l) => <li key={l.url} className="border-b border-line"><a href={l.url} target={l.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="flex items-center justify-between gap-3 py-3 text-[14px] text-ink hover:text-saffron">{l.label || l.url}{l.url.startsWith("http") ? <ExternalLink size={14} className="shrink-0 text-ink-3" /> : <ArrowRight size={14} className="shrink-0 text-ink-3" />}</a></li>)}</ul></div>}
          <div><h2 className="mb-2 text-[14px] font-semibold text-ink">His other places</h2><ul className="border-t border-line">{others.map((o) => <li key={o.id} className="border-b border-line"><Link href={`/gurudeva/${o.slug}`} className="flex items-center gap-3 py-2.5 text-[14px] text-ink hover:text-saffron">{coverOf(o) ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={pic(thumb(coverOf(o))!, 160)} alt="" loading="lazy" className="h-9 w-12 shrink-0 rounded-md object-cover" /> : <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md bg-[#fbf7ef] text-saffron"><Landmark size={15} strokeWidth={1.6} /></span>}{o.title}</Link></li>)}</ul>
            <Link href="/gurudeva/projects" className="mt-5 flex w-fit items-center gap-1.5 text-[14px] font-medium text-saffron hover:underline">All projects<ArrowRight size={14} /></Link>
            <Link href="/gurudeva/smriti-bhavan" className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-medium text-saffron hover:underline">Smṛti Bhavan<ArrowRight size={14} /></Link></div>
        </aside>
      </div>
    </div>
  );
}
