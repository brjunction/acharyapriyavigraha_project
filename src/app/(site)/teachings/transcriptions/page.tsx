import { cmsOverride } from "@/lib/cms/render";
import { Headphones, BookOpen, Quote, Radio } from "lucide-react";
import { Rows } from "@/components/hub/door";
import { PageHero } from "@/components/ui";
import { TranscriptionBrowser, type TItem } from "./browser";
import { sql, hasDb } from "@/lib/db";
import { verseRef } from "@/lib/content/text";

export const metadata = { title: "Transcriptions" };
export const revalidate = 600;
const TYPE: Record<string, string> = { lecture: "Lecture", darshan: "Darśana", qa: "Questions & Answers", festival: "Festival", interview: "Interview", conversation: "Conversation" };

export default async function Page() {
  const cms = await cmsOverride('/teachings/transcriptions'); if (cms) return cms;
  const rows: any[] = hasDb() ? ((await sql`select slug, code, title, to_char(date, 'YYYY-MM-DD') date, place, country, kind, type, scripture, canto, chapter, verse, topics, language from audios where status = 'published' and kind not in ('kirtan','bhajan') and jsonb_array_length(coalesce(transcript, '[]'::jsonb)) > 0 order by date desc nulls last`.catch(() => [])) as any[]) : [];
  const items: TItem[] = rows.map((r) => ({ slug: r.slug, href: r.code ? `/audios/${r.code}` : `/teachings/audio/${r.slug}`, title: r.title, date: r.date || "", place: [r.place, r.country].filter(Boolean).join(", "), type: r.scripture ? "Lecture" : TYPE[r.type] || TYPE[r.kind] || r.type || "Lecture", scripture: verseRef(r) || undefined, topics: r.topics || [], languages: [r.language || "en"] }));
  return <Original items={items} />;
}

function Original({ items }: { items: TItem[] }) {
  return (
    <>
      <PageHero crumbs={[{ href: "/teachings", label: "His Teachings" }, { label: "Transcriptions" }]} title="Transcriptions"
        intro={`${items.length ? `${items.length.toLocaleString()} ${items.length === 1 ? "lecture is" : "lectures are"} available as text so far.` : "His lectures, written down word for word, will appear here one by one as each is checked."}${items.length ? " Choose a year and month, or narrow by type, topic, place and language." : ""}`} />
      {items.length ? <TranscriptionBrowser items={items} /> : <Meanwhile />}
    </>
  );
}

/** Until the first transcription is published: where his words can be heard and read already. */
function Meanwhile() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-24 pt-12 sm:px-8">
      <h2 className="mb-3 text-[20px] text-ink sm:text-[22px]">Hear and read him now</h2>
      <Rows items={[
        { href: "/teachings/audio", label: "Audio lectures", desc: "Every recorded lecture, by year, place and verse", icon: Headphones }, { href: "/teachings/books", label: "Books", desc: "His lectures as books, to read online", icon: BookOpen },
        { href: "/teachings/quotes", label: "Quotes", desc: "By subject, each with its source", icon: Quote }, { href: "/teachings/radio", label: "24-hour Radio", desc: "His lectures and bhajanas, day and night", icon: Radio },
      ]} />
    </div>
  );
}
