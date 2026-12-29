import { NewHome } from "@/components/home-new/home";
import { getHomeData } from "@/components/home-new/data";

export const revalidate = 300;
export const metadata = { title: "New home screen", robots: { index: false, follow: false } };
export default async function Page() { return <NewHome data={await getHomeData()} />; }
