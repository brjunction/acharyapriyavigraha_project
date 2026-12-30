import Link from "next/link";
import { NestedPage, cmsMetadata } from "@/lib/cms/render";
import { ALL_LANGUAGES } from "@/lib/languages";
import { PageHero } from "@/components/ui";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; rest: string[] }> }) { const { lang, rest } = await params; return ALL_LANGUAGES.some((x) => x.code === lang) ? {} : cmsMetadata([lang, ...rest]); }

export default async function Page({ params }: { params: Promise<{ lang: string; rest: string[] }> }) {
  const { lang, rest } = await params;
  const l = ALL_LANGUAGES.find((x) => x.code === lang && x.code !== "en");
  if (!l) return <NestedPage segments={[lang, ...rest]} />;
  const name = rest.join(" / ").replace(/-/g, " "); const Name = name[0].toUpperCase() + name.slice(1);
  return (
    <div className="bg-white">
      <PageHero title={`${Name} in ${l.name}`} intro={`Being prepared. Each translation appears here once it has been reviewed.`}>
        <div className="mt-7 flex flex-wrap gap-2.5"><Link href={`/${lang}`} className="btn btn-primary !h-11 !px-5">Back to {l.native}</Link><Link href="/about/contact" className="btn btn-ghost !h-11 !px-5">Help translate</Link></div>
      </PageHero>
      <div className="min-h-[30vh]" />
    </div>
  );
}
