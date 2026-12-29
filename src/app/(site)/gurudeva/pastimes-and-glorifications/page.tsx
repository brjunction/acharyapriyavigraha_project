import { permanentRedirect } from "next/navigation";
import { cmsOverride } from "@/lib/cms/render";
import { Front } from "@/components/tribute/rooms";

export const metadata = { title: "Pastimes & Glorifications", description: "Those who knew Śrīla Gurudeva remember his words, moods and pastimes, and glorify him in Vyāsa-pūjā offerings, poems and films." };
export const revalidate = 300;

/** The front of four rooms: Pastimes, Memories, Glorifications and Vyāsa-pūjā. */
export default async function Page({ searchParams }: { searchParams: Promise<{ films?: string }> }) {
  const cms = await cmsOverride("/gurudeva/pastimes-and-glorifications"); if (cms) return cms;
  const { films } = await searchParams; if (films && ["pastimes", "memories", "glorifications"].includes(films)) permanentRedirect(`/gurudeva/${films}`); // the first form of these addresses
  return <Front />;
}
