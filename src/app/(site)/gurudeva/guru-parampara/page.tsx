import { cmsOverride } from "@/lib/cms/render";
import { Parampara } from "@/components/parampara/parampara";

export const metadata = { title: "Guru Paramparā", description: "The disciplic succession from Lord Kṛṣṇa, through Śrī Caitanya Mahāprabhu, to Śrīla Prabhupāda and his disciple Śrīla Gurudeva." };
export const revalidate = 300;

export default async function Page() {
  const cms = await cmsOverride("/gurudeva/guru-parampara"); if (cms) return cms;
  return <Parampara />;
}
