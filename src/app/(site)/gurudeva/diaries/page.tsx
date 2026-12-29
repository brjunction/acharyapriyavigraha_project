import { cmsOverride } from "@/lib/cms/render";
import { DiaryHome } from "@/components/diary/diary-home";
import { diaryCover, diaryIndex, diaryLanguages, diaryOpenPage } from "@/lib/content/diary-public";
import { redirect } from "next/navigation";

export const metadata = { title: "Devotional Diary — prayers to Śrī Gopāl Jiu", description: "The diary Śrī Śrīmad Gour Govinda Swāmī Gurudeva wrote throughout his life as prayers to his beloved Deity, Śrī Gopāl Jiu." };
export const revalidate = 300;

export default async function Page({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const cms = await cmsOverride("/gurudeva/diaries"); if (cms) return cms;
  const [list, cover, { e }, langs, open] = await Promise.all([diaryIndex(), diaryCover(), searchParams, diaryLanguages(), diaryOpenPage()]);
  if (e) redirect(`/gurudeva/diaries/${e}`);
  return <DiaryHome entries={list} cover={cover} langs={langs} openPage={open} />;
}
