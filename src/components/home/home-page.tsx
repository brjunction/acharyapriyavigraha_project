/* The home page. Rendered by / and, with another design chosen, by /home-new?blessing=… */
import { WEBFOLIO } from "@/lib/webfolio-on";
import { Hero } from "@/components/home-client";
import { Blessing } from "@/components/home/blessing";
import { ThreeThings, OnPrabhupada } from "@/components/gurudeva-instructions";
import { NumbersSection, WebFolioSection, type HomeLecture } from "@/components/home/sections";
import { KrishnaSentOpening, VerseBand } from "@/components/home/opening";
import { FounderJourney } from "@/components/home/founder-journey";
import { ListenNew } from "@/components/home/new-sections";
import { BooksHome } from "@/components/home/parts/books";
import { SubjectsHome } from "@/components/home/parts/subjects";
import { GopalHome } from "@/components/home/parts/gopal";
import { TributesHome } from "@/components/home/parts/tributes";
import { SmritiHome } from "@/components/home/parts/smriti";
import { GalleryStrip } from "@/components/home/parts/gallery-strip";
import { EverythingHome } from "@/components/home/parts/everything";
import { ThanksHome } from "@/components/home/parts/thanks";
import { shelfBooks, subjectQuotes, toSubjects, toTributes, galleryCount } from "@/lib/content/home-parts";
import { tribute } from "@/lib/content/tribute";
import { AppSection } from "@/components/app/app-section";
import { WordsForToday } from "@/components/home/words-for-today";
import { wordsOfTheWeek } from "@/lib/content/quotes";
import { sql, hasDb } from "@/lib/db";
import { STATS } from "@/lib/data";
import { topics as getTopics } from "@/lib/content/topics";


const one = async (q: Promise<any[]>) => { try { return Number((await q)[0]?.n || 0); } catch { return 0; } };
const rows = async <T,>(q: Promise<any[]>) => { try { return (await q) as T[]; } catch { return [] as T[]; } };

export async function HomePage({ blessing }: { blessing?: string }) {
  const db = hasDb();
  const [lectures, kirtans, videos, transcripts, quotes, latest, shelf, tps, words, said, praise, gallery, inLibrary] = await Promise.all([
    db ? one(sql`select count(*)::int n from audios where status = 'published' and kind not in ('kirtan','bhajan')`) : STATS.lectures,
    db ? one(sql`select count(*)::int n from audios where status = 'published' and kind in ('kirtan','bhajan')`) : 0,
    db ? one(sql`select count(*)::int n from videos where status = 'published'`) : STATS.videos,
    db ? one(sql`select count(*)::int n from audios where status = 'published' and transcript_status = 'done'`) : STATS.transcriptions,
    db ? one(sql`select count(*)::int n from excerpts where status = 'published' and slug not like 'sample-%'`) : 0,
    db ? rows<HomeLecture>(sql`select slug, title, to_char(date, 'YYYY-MM-DD') date, place, duration_sec, transcript_status from audios where status = 'published' and kind not in ('kirtan','bhajan') order by created_at desc limit 5`) : [],
    shelfBooks(),
    getTopics().catch(() => []),
    wordsOfTheWeek().catch(() => []),
    subjectQuotes(),
    tribute().then((x) => toTributes(x.entries)).catch(() => ({ memories: [], today: [], praisers: 0, told: [], offerings: [] })),
    galleryCount(),
    db ? one(sql`select count(*)::int n from books where status = 'published' and library = 'main' and slug <> 'the-life-of-srila-gurudeva'`) : STATS.books,
  ]);
  const books = inLibrary + 1; // with the life of Śrīla Gurudeva, which is kept in the code
  const subjects = toSubjects(tps, said);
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
      <SmritiHome />
      <AppSection />
      <ListenNew latest={latest} lectures={lectures} kirtans={kirtans} videos={videos} transcripts={transcripts} />
      <OnPrabhupada />
      <BooksHome books={shelf} />
      <SubjectsHome subjects={subjects} />
      <GopalHome />
      <TributesHome {...praise} />
      <GalleryStrip {...gallery} />
      <EverythingHome n={{ lectures, kirtans, videos, books, subjects: tps.length, quotes }} covers={shelf.filter((b, i) => b.cover && shelf.findIndex((x) => x.title === b.title) === i).slice(0, 3).map((b) => b.cover!)} />
      {WEBFOLIO && <WebFolioSection />}
      <ThanksHome />
    </>
  );
}
