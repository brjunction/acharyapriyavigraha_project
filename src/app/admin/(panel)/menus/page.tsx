import { MenusScreen, MenusEditor, SimpleMenuEditor } from "@/components/admin/menus-editor";
import { getSavedMenus, getSimpleCfg } from "@/lib/menus-server";
import { toJson } from "@/lib/menus";
export default async function Page() {
  const [saved, simple] = await Promise.all([getSavedMenus(), getSimpleCfg()]);
  return (
    <MenusScreen simple={<SimpleMenuEditor initial={simple || {}} />} advanced={<MenusEditor initial={saved?.length ? saved : toJson()} defaults={toJson()} />} />
  );
}
