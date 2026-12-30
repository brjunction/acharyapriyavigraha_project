import { cmsOverride } from "@/lib/cms/render";
import { allAuthors } from "@/lib/content/articles-public";
import { findArticles, toFind } from "@/lib/content/articles-find";
import { WritingsHeader } from "@/components/articles/header";
import { ArticleLibrary } from "@/components/articles/library";

export const revalidate = 300;
export const metadata = { title: "Articles", description: "Articles from the lectures and books of Śrī Śrīmad Gour Govinda Swāmī Gurudeva, and by his disciples and others, arranged by writer, source, subject and series." };

export default async function Page() {
  const cms = await cmsOverride("/teachings/articles"); if (cms) return cms;
  const [first, authors] = await Promise.all([findArticles(toFind(() => null)), allAuthors()]);
  return (
    <>
      <WritingsHeader at="/teachings/articles" title="Articles" intro="Śrīla Gurudeva’s own words from his lectures and books, and what others have written." stats={[`${first.all.toLocaleString()} articles`, `${authors.length} ${authors.length === 1 ? "author" : "authors"}`]} />
      <ArticleLibrary first={first} authors={authors} />
    </>
  );
}
