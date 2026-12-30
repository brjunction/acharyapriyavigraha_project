import { cmsOverride } from "@/lib/cms/render";
import { AboutHome } from "@/components/about/about-home";

export const metadata = { title: "About", description: "Why and how Taptajīvanam exists: the archive of Śrī Śrīmad Gour Govinda Swāmī Gurudeva, conceived in 2019 by Śrīla Haladhara Swāmī Guru Mahārāja." };

export default async function Page() {
  const cms = await cmsOverride("/about"); if (cms) return cms;
  return <AboutHome />;
}
