import Link from "next/link";
import { cmsOverride } from "@/lib/cms/render";
import { Cards } from "@/components/archive/views";
import { COLLECTIONS } from "@/lib/archive/config";
import { listItems } from "@/lib/archive/server";

export const metadata = { title: "Pastimes & Glorifications", description: "Those who knew Śrīla Gurudeva remember his words, moods and pastimes, and glorify him in offerings, poems and songs." };
export const revalidate = 300;

const SHOWN = 6;

/** The two collections on one page; each still has its own full page with sections and search. */
export default async function Page() {
  const cms = await cmsOverride("/gurudeva/pastimes-and-glorifications"); if (cms) return cms;
  const parts = await Promise.all([["memories", "Pastimes & memories"], ["glorifications", "Glorifications"]].map(async ([key, title]) => ({ c: COLLECTIONS[key], title, items: await listItems(key) })));
  return (
    <div className="bg-white">
      <div className="border-b border-[#efe4cf] bg-[#fbf7ef]"><div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-[27px] leading-tight text-ink sm:text-[34px]">Pastimes &amp; Glorifications</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-2">Those who knew Śrīla Gurudeva remember his words, his moods and his pastimes, and glorify him.</p>
      </div></div>
      <main className="mx-auto max-w-[1180px] space-y-14 px-4 pb-20 pt-10 sm:px-6">
        {parts.map(({ c, title, items }) => (
          <section key={c.key}>
            <div className="mb-5 flex items-end justify-between gap-4"><div><h2 className="text-[20px] text-ink">{title}</h2><p className="mt-0.5 max-w-2xl text-[13px] text-ink-3">{c.intro}</p></div>{items.length > 0 && <Link href={c.base} className="shrink-0 text-[12.5px] font-medium text-saffron hover:underline">See all {items.length}</Link>}</div>
            {items.length ? <Cards c={c} items={items.slice(0, SHOWN)} /> : <p className="rounded-2xl border border-dashed border-line px-6 py-10 text-center text-[13px] text-ink-3">These are being gathered and will appear here.</p>}
          </section>))}
      </main>
    </div>
  );
}
