import { cmsOverride } from "@/lib/cms/render";
import { Founder } from "@/components/about/founder";

export const metadata = { title: "Śrīla Haladhara Swāmī Guru Mahārāja", description: "Śrīla Haladhara Swāmī Guru Mahārāja, disciple of Śrī Śrīmad Gour Govinda Swāmī Gurudeva and founder of Taptajīvanam: his life, his service and his wish." };

export default async function Page() {
  const cms = await cmsOverride("/about/founder"); if (cms) return cms;
  return <Founder />;
}
