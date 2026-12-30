import Link from "next/link";
import { allAuthors, allArticles } from "@/lib/content/articles-public";
import { WritingsHeader, Avatar } from "@/components/articles/header";
import { ShelfPic } from "@/components/articles/marks";
import { ORIGINS } from "@/lib/content/article-origin";

export const revalidate = 300;
export const metadata = { title: "Authors", description: "Everyone whose articles are published on Taptajīvanam." };

export default async function Page() {
  const [authors, items] = await Promise.all([allAuthors(), allArticles()]);
  // each author stands on the shelf that holds most of their articles
  const home = (name: string) => { const n: Record<string, number> = {}; items.forEach((x) => { if (x.author === name) n[x.origin] = (n[x.origin] || 0) + 1; }); return Object.entries(n).sort((x, y) => y[1] - x[1])[0]?.[0] || "devotees"; };
  const shelves = ORIGINS.map(([k, l, about]) => [k, l, about, authors.filter((a) => home(a.name) === k)] as const).filter((x) => x[3].length);
  return (
    <>
      <WritingsHeader at="/teachings/articles/authors" title="Authors" intro="Śrīla Gurudeva, Śrīla Guru Mahārāja, and the devotees who have written about his teachings." stats={[`${authors.length} ${authors.length === 1 ? "author" : "authors"}`]} crumbs={[["/teachings/articles", "Articles"]]} />
      <div className="mx-auto max-w-[1240px] px-4 pb-20 sm:px-6">
        {shelves.map(([k, l, about, list]) => <section key={k} className="pt-9">
          <h2 className="text-[17px] font-semibold text-ink">{l}</h2><p className="mt-0.5 text-[13.5px] text-ink-2">{about}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((a) => { const latest = items.filter((x) => x.author === a.name).slice(0, 2); return (
            <Link key={a.name} href={`/teachings/articles/authors/${a.slug}`} className="group rounded-xl border border-line p-5 transition hover:border-line-strong hover:shadow-[0_12px_30px_-20px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-3">{!a.photo && k !== "devotees" ? <ShelfPic origin={k} size={52} /> : <Avatar name={a.name} photo={a.photo} size={52} />}<div className="min-w-0"><p className="text-[15px] font-semibold leading-snug text-ink underline-offset-2 group-hover:underline">{a.name}</p><p className="mt-0.5 text-[12.5px] text-ink-3">{a.role ? `${a.role} · ` : ""}{a.n} {a.n === 1 ? "article" : "articles"}</p></div></div>
              {a.bio && <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-ink-2">{a.bio}</p>}
              {latest.length > 0 && <ul className="mt-3 space-y-1 border-t border-line pt-3">{latest.map((x) => <li key={x.slug} className="truncate text-[12.5px] text-ink-2">{x.title}</li>)}</ul>}
            </Link>); })}</div>
        </section>)}
        {!authors.length && <p className="py-16 text-center text-[13.5px] text-ink-3">Authors appear here as articles are published.</p>}
      </div>
    </>
  );
}
