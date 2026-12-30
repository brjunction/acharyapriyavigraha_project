import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container, PageHero } from "@/components/ui";
import { LanguageDirectory } from "@/components/language-directory";
import { Scripts } from "@/components/languages/scripts";

export const metadata = { title: "Translations" };

export default function Page() {
  return (
    <div className="bg-white">
      <PageHero title="Translations" intro="Every language has its own place here: lectures, quotes and books. Every translation is reviewed before it appears." aside={<Scripts />}>
        <Link href="/about/contact" className="btn btn-primary mt-7 !h-11 !px-5">Help translate<ArrowRight size={15} /></Link>
      </PageHero>
      <Container className="pb-24"><LanguageDirectory /></Container>
    </div>
  );
}
