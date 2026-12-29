import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cmsOverride } from "@/lib/cms/render";
import { Cards } from "@/components/archive/views";
import { COLLECTIONS } from "@/lib/archive/config";
import { listItems } from "@/lib/archive/server";
import { filmsAbout, type FilmKind } from "@/lib/content/films";
import { ACCOUNTS } from "@/lib/content/ananda-sambada";
import { Films } from "@/components/gurudeva/films";
import { Credit } from "@/components/gurudeva/credit";

export const metadata = { title: "Pastimes & Glorifications", description: "Those who knew Śrīla Gurudeva remember his words, moods and pastimes, and glorify him in offerings, poems and songs." };
export const revalidate = 300;

const HERE = "/gurudeva/pastimes-and-glorifications";
const FILMS: Record<FilmKind, string> = { memories: "Memories on film", pastimes: "Pastimes on film", glorifications: "Glorifications on film" };

function Head({ id, title, text, href, more }: { id?: string; title: string; text?: string; href?: string; more?: string }) {
  return <div id={id} className="mb-6 flex scroll-mt-32 items-end justify-between gap-4"><div><h2 className="text-[20px] text-ink">{title}</h2>{text && <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-ink-2">{text}</p>}</div>{href && <Link href={href} className="shrink-0 text-[13px] font-medium text-saffron hover:underline">{more}</Link>}</div>;
}

/** Memories, pastimes and glorifications on one page: what is written in the archive, the films about him from the
    Videos section, and the accounts kept at Ananda Sambada. */
export default async function Page({ searchParams }: { searchParams: Promise<{ films?: string }> }) {
  const cms = await cmsOverride(HERE); if (cms) return cms;
  const { films } = await searchParams; const kind = (films && films in FILMS ? films : null) as FilmKind | null;
  if (kind) { const { films: xs } = await filmsAbout(kind, 300); return (
    <div className="bg-white"><main className="mx-auto max-w-[1180px] px-4 pb-20 pt-10 sm:px-6">
      <Link href={HERE} className="text-[13px] text-ink-3 hover:text-ink hover:underline">Pastimes &amp; Glorifications</Link>
      <h1 className="mt-2 text-[27px] leading-tight text-ink sm:text-[32px]">{FILMS[kind]}</h1>
      <p className="mb-8 mt-2 text-[14px] text-ink-2">{xs.length} films from the Videos section. Titles are as their channels wrote them.</p>
      {xs.length ? <Films films={xs} /> : <p className="text-[14px] text-ink-3">There are no films here yet.</p>}
    </main></div>); }
  const [memories, glorifications, mf, pf, gf] = await Promise.all([listItems("memories"), listItems("glorifications"), filmsAbout("memories", 12), filmsAbout("pastimes", 6), filmsAbout("glorifications", 6)]);
  // a film that already stands with a memory is not shown twice; rows stay full
  const told = memories.map((m) => m.media || ""); mf.films = mf.films.filter((f) => !told.some((u) => u.includes(f.youtube_id))).slice(0, 3);
  for (const x of [pf, gf]) if (x.films.length > 3 && x.films.length < 6) x.films = x.films.slice(0, 3);
  const jump = [["#memories", "Memories"], ["#pastimes", "Pastimes on film"], ["#accounts", "Written accounts"], ["#glorifications", "Glorifications"]];
  return (
    <div className="bg-white">
      <div className="border-b border-[#efe4cf] bg-[#fbf7ef]"><div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-[27px] leading-tight text-ink sm:text-[34px]">Pastimes &amp; Glorifications</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-2">Those who knew Śrīla Gurudeva remember his words, his moods and his pastimes, and glorify him.</p>
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">{jump.map(([h, l]) => <a key={h} href={h} className="rounded-full border border-[#e6d6b8] bg-white px-4 py-2 text-[13px] font-medium text-ink-2 transition hover:border-[#c9a77d] hover:text-ink">{l}</a>)}</nav>
      </div></div>
      <main className="mx-auto max-w-[1180px] space-y-16 px-4 pb-20 pt-12 sm:px-6">
        <section>
          <Head id="memories" title="Memories" text={COLLECTIONS.memories.intro} href={COLLECTIONS.memories.base} more={`See all ${memories.length}`} />
          <Cards c={COLLECTIONS.memories} items={memories.slice(0, 3)} />
          {mf.films.length > 0 && <div className="mt-10"><Head title={FILMS.memories} href={`${HERE}?films=memories`} more={`See all ${mf.total}`} /><Films films={mf.films} /></div>}
        </section>
        {pf.films.length > 0 && <section><Head id="pastimes" title={FILMS.pastimes} text="Pastimes of Śrīla Gurudeva told on film by devotees and channels that love to speak of him." href={`${HERE}?films=pastimes`} more={`See all ${pf.total}`} /><Films films={pf.films} /></section>}
        <section>
          <Head id="accounts" title="Written accounts" text="Accounts by his disciples and godbrothers, to be read in full at Ananda Sambada." />
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">{ACCOUNTS.map((g) => (
            <div key={g.title}><h3 className="border-b border-line pb-2.5 text-[14px] font-semibold text-ink">{g.title}</h3>
              <ul className="divide-y divide-line">{g.items.map((a) => <li key={a.url}><a href={a.url} target="_blank" rel="noreferrer" className="group flex items-start gap-4 py-3.5"><span className="min-w-0 flex-1"><span className="block text-[15px] font-medium leading-snug text-ink group-hover:text-saffron">{a.title}</span><span className="mt-1 block text-[13.5px] leading-relaxed text-ink-2">{a.text}</span><span className="mt-1 block text-[12.5px] text-ink-3">{a.by}</span></span><ArrowUpRight size={16} className="mt-1 shrink-0 text-ink-3 transition group-hover:text-saffron" /></a></li>)}</ul></div>))}</div>
          <Credit what="These accounts are" className="mt-8" />
        </section>
        <section>
          <Head id="glorifications" title="Glorifications" text={COLLECTIONS.glorifications.intro} href={COLLECTIONS.glorifications.base} more={`See all ${glorifications.length}`} />
          <Cards c={COLLECTIONS.glorifications} items={glorifications.slice(0, 6)} />
          {gf.films.length > 0 && <div className="mt-10"><Head title={FILMS.glorifications} href={`${HERE}?films=glorifications`} more={`See all ${gf.total}`} /><Films films={gf.films} /></div>}
        </section>
      </main>
    </div>
  );
}
