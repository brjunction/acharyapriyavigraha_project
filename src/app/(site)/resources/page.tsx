import { cmsOverride } from "@/lib/cms/render";
import { getMenus } from "@/lib/menus-server";
import { PageHero } from "@/components/ui";
import { Door, Group, Rows, hub as s } from "@/components/hub/door";

export const metadata = { title: "Resources" };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default async function Page() {
  const cms = await cmsOverride("/resources"); if (cms) return cms;
  const menu = (await getMenus()).find((m) => m.key === "resources"); const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const art: Record<string, { tone: string; body: React.ReactNode }> = {
    "/resources/mobile-app": { tone: "linear-gradient(160deg,#dcebf7,#fdf1dc 75%)", body: <span className="zoom absolute inset-0">{([["listen", "left-[24%] top-[20%] h-[104%] -rotate-[4deg]"], ["gallery", "left-[76%] top-[20%] h-[104%] rotate-[4deg]"], ["home", "left-1/2 top-[11%] h-[118%]"]] as const).map(([k, c]) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img key={k} src={`/app/${k}.webp`} alt="" loading="lazy" className={`absolute w-auto max-w-none -translate-x-1/2 rounded-[16px] border-[4px] border-[#1c1410] shadow-[0_24px_36px_-18px_rgba(40,20,5,.7)] ${c}`} />))}</span> },
    "/resources/vaishnava-calendar": { tone: "linear-gradient(140deg,#f3dfbd,#e9c896)", body: <span className="zoom absolute inset-0 flex items-center justify-center"><span className={s.leaf}><i>{MONTHS[now.getMonth()]}</i><b>{now.getDate()}</b></span></span> },
  };
  return (
    <div className="bg-white">
      <PageHero title={menu?.label ?? "Resources"} intro={menu?.intro} />
      <div className="mx-auto max-w-[1240px] px-5 pb-20 sm:px-8 sm:pb-24">
        {menu?.groups.map((g) => { const doors = g.links.filter((l) => art[l.href]), rows = g.links.filter((l) => !art[l.href]).map((l) => ({ href: l.href, label: l.label, desc: l.desc, icon: l.icon })); return (
          <Group key={g.title} title={g.title}>
            {doors.length > 0 && <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">{doors.map((l) => <Door key={l.href} href={l.href} name={l.label} desc={l.desc} ratio="h-[230px] sm:h-[300px]" tone={art[l.href].tone}>{art[l.href].body}</Door>)}</div>}
            {rows.length > 0 && <Rows items={rows} className={`${doors.length ? "mt-8" : "-mt-3"} lg:!grid-cols-3`} />}
          </Group>); })}
      </div>
    </div>
  );
}
