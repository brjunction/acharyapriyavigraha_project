import { MediaTabs } from "@/components/media/header";
import { RadioPage } from "@/components/radio/radio-page";

export const metadata = { title: "24-hour Radio", description: "The lectures and bhajanas of Śrī Śrīmad Gour Govinda Swāmī Gurudeva, on the air day and night. Everyone hears the same moment, wherever they are.", alternates: { canonical: "/teachings/radio" } };

export default function Page() {
  return <div className="bg-white"><div className="border-b border-line"><div className="mx-auto max-w-[1400px] px-3 pt-1.5 sm:px-6"><MediaTabs at="/teachings/radio" /></div></div><RadioPage /></div>;
}
