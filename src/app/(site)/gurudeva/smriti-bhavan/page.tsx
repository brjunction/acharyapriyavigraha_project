import type { Metadata } from "next";
import { cmsMetadata, cmsOverride } from "@/lib/cms/render";
import { opening } from "@/components/smriti/data";
import { SmritiPage } from "@/components/smriti/smriti-page";

export const revalidate = 300;
export async function generateMetadata(): Promise<Metadata> {
  const m = await cmsMetadata(["gurudeva", "smriti-bhavan"]); if (m.title) return m;
  return { title: "Smṛti Bhavan", description: "Every remembrance of Śrīla Gurudeva in one place: photographs, his diary and letters, lectures and kīrtanas, memories, his belongings, his places and his life, by kind, by year and by place." };
}
/** Everything here comes from the archive, so what is added in the Studio takes its place by itself. */
export default async function Page() { return (await cmsOverride("/gurudeva/smriti-bhavan")) ?? <SmritiPage data={await opening()} />; }
