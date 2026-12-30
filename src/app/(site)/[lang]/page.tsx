import { NestedPage, cmsMetadata } from "@/lib/cms/render";
import { ALL_LANGUAGES } from "@/lib/languages";
import { LanguageHome } from "@/components/languages/home";
import { wordsFor } from "@/lib/content/his-words";
import { sql, hasDb } from "@/lib/db";

const COPY: Record<string, { welcome: string; intro: string }> = {
  hi: { welcome: "हरे कृष्ण, स्वागत है", intro: "श्रील गौर गोविन्द स्वामी के प्रवचन, उद्धरण और पुस्तकें हिन्दी में।" },
  or: { welcome: "ହରେ କୃଷ୍ଣ, ସ୍ୱାଗତ", intro: "ଶ୍ରୀଲ ଗୌର ଗୋବିନ୍ଦ ସ୍ୱାମୀଙ୍କ ପ୍ରବଚନ, ଉକ୍ତି ଓ ପୁସ୍ତକ ଓଡ଼ିଆରେ।" },
  bn: { welcome: "হরে কৃষ্ণ, স্বাগতম", intro: "শ্রীল গৌর গোবিন্দ স্বামীর প্রবচন, উদ্ধৃতি ও গ্রন্থ বাংলায়।" },
  ru: { welcome: "Харе Кришна, добро пожаловать", intro: "Лекции, цитаты и книги Шрилы Гоур Говинды Свами на русском языке." },
  nl: { welcome: "Hare Kṛṣṇa, welkom", intro: "Lezingen, citaten en boeken van Śrī Śrīmad Gour Govinda Swāmī Gurudeva in het Nederlands." },
  id: { welcome: "Hare Kṛṣṇa, selamat datang", intro: "Ceramah, kutipan, dan buku Śrī Śrīmad Gour Govinda Swāmī Gurudeva dalam bahasa Indonesia." },
  es: { welcome: "Hare Kṛṣṇa, bienvenidos", intro: "Conferencias, citas y libros de Śrī Śrīmad Gour Govinda Swāmī Gurudeva en español." },
};

/** Any other one-word address is looked up in the Studio’s own pages, which needs the visitor’s sign-in; so this page is made on request. */
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) { const { lang } = await params; return ALL_LANGUAGES.some((x) => x.code === lang) ? {} : cmsMetadata([lang]); }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const l = ALL_LANGUAGES.find((x) => x.code === lang);
  if (!l) return <NestedPage segments={[lang]} />;
  const c = COPY[lang] ?? { welcome: `${l.native}`, intro: `Taptajīvanam in ${l.name} is being prepared. Translators and reviewers are welcome.` };
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const [books, words] = await Promise.all([
    hasDb() ? (sql`select slug, title, cover_url from books where status = 'published' and library = 'main' and language = ${lang} order by position, title limit 10` as Promise<any[]>).catch(() => []) : [],
    wordsFor(now.getMonth() + 1, now.getDate()),
  ]);
  return <LanguageHome l={l} welcome={c.welcome} intro={c.intro} books={books} words={words[0]} />;
}
