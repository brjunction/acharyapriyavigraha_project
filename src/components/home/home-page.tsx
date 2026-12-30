/* The home page. Rendered by / and, with another design chosen, by /home-new?blessing=… */
import { LIFE_BOOK, withLife } from "@/lib/content/life-book";
import { WEBFOLIO } from "@/lib/webfolio-on";
import { Hero } from "@/components/home-client";
import { Blessing } from "@/components/home/blessing";
import { ThreeThings, OnPrabhupada } from "@/components/gurudeva-instructions";
import { NumbersSection, WebFolioSection, type HomeLecture, type HomeBook } from "@/components/home/sections";
import { KrishnaSentOpening, VerseBand } from "@/components/home/opening";
import { FounderJourney } from "@/components/home/founder-journey";
import { ListenNew, BooksNew, EverythingNew, ThanksNew } from "@/components/home/new-sections";
import { AppSection } from "@/components/app/app-section";
import { WordsForToday } from "@/components/home/words-for-today";
import { wordsOfTheWeek } from "@/lib/content/quotes";
import { SubjectIndex } from "@/components/home/archive-sections";
import { sql, hasDb } from "@/lib/db";
import { STATS } from "@/lib/data";
import { topics as getTopics } from "@/lib/content/topics";


const one = async (q: Promise<any[]>) => { try { return Number((await q)[0]?.n || 0); } catch { return 0; } };
const rows = async <T,>(q: Promise<any[]>) => { try { return (await q) as T[]; } catch { return [] as T[]; } };

export async function HomePage({ blessing }: { blessing?: string }) {
  const db = hasDb();
  const [lectures, kirtans, videos, transcripts, books_, quotes, latest, shelf_, tps, words] = await Promise.all([
    db ? one(sql`select count(*)::int n from audios where status = 'published' and kind not in ('kirtan','bhajan')`) : STATS.lectures,
    db ? one(sql`select count(*)::int n from audios where status = 'published' and kind in ('kirtan','bhajan')`) : 0,
    db ? one(sql`select count(*)::int n from videos where status = 'published'`) : STATS.videos,
    db ? one(sql`select count(*)::int n from audios where status = 'published' and transcript_status = 'done'`) : STATS.transcriptions,
    db ? one(sql`select count(*)::int n from books where status = 'published' and library = 'main'`) : STATS.books,
    db ? one(sql`select count(*)::int n from excerpts where status = 'published' and slug not like 'sample-%'`) : 0,
    db ? rows<HomeLecture>(sql`select slug, title, to_char(date, 'YYYY-MM-DD') date, place, duration_sec, transcript_status from audios where status = 'published' and kind not in ('kirtan','bhajan') order by created_at desc limit 5`) : [],
    db ? rows<HomeBook>(sql`select slug, title, cover_url, language from books where status = 'published' and library = 'main' order by position, title limit 8`) : [],
    getTopics().catch(() => []),
    wordsOfTheWeek().catch(() => []),
  ]);
  const shelf = withLife(shelf_).slice(0, 8), books = books_ + (db && shelf[0]?.slug === LIFE_BOOK.slug && shelf_[0]?.slug !== LIFE_BOOK.slug ? 1 : 0);
  const topics = tps.map((t) => ({ name: t.name, slug: t.slug, parent: t.parent }));
  return (
    <>
      <Hero />
      <VerseBand />
      {/* “Kṛṣṇa sent him”: the new design here; /home-new?blessing=… still shows the four older ones */}
      {blessing ? <Blessing v={blessing} /> : <KrishnaSentOpening />}
      <FounderJourney />
      <ThreeThings />
      <NumbersSection items={[
        { n: lectures, label: "Lectures", sub: "audio, 1985–1996" },
        { n: kirtans, label: "Kīrtanas", sub: "songs he sang" },
        { n: videos, label: "Videos", sub: "from the channels" },
        { n: transcripts, label: "Transcriptions", sub: "to read along" },
        { n: books, label: "Books", sub: "to read online" },
        { n: quotes || tps.length, label: quotes ? "Compilations" : "Topics", sub: quotes ? "quotes, verses, stories" : "in Tattva" },
      ]} />
      <WordsForToday days={words} />
      <AppSection />
      <ListenNew latest={latest} lectures={lectures} kirtans={kirtans} videos={videos} transcripts={transcripts} />
      <OnPrabhupada />
      <BooksNew shelf={shelf} />
      <SubjectIndex topics={topics} />
      <EverythingNew />
      {WEBFOLIO && <WebFolioSection />}
      <ThanksNew />
    </>
  );
}
