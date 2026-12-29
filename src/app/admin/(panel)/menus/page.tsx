import { MenusEditor } from "@/components/admin/menus-editor";
import { getSavedMenus } from "@/lib/menus-server";
import { toJson } from "@/lib/menus";
export default async function Page() {
  const saved = await getSavedMenus();
  return (
    <div>
      <div className="mb-6"><h1 className="text-[26px] font-bold tracking-[-0.03em]">Website menu</h1><p className="text-ink-3">The one menu at the top of the website, the same on phone and laptop. Every page here is shown at once when the menu is open.</p></div>
      <MenusEditor initial={saved?.length ? saved : toJson()} defaults={toJson()} />
    </div>
  );
}
