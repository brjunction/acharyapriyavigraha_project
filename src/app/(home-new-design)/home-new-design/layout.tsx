import { MenusProvider } from "@/components/menus-context";
import { getSavedMenus, getSimpleCfg } from "@/lib/menus-server";
import { SearchPalette } from "@/components/search";
import { AudioPlayer } from "@/components/player/player";
import { Announcement } from "@/components/announcement";

/** The proposed home screen has its own bar and footer, so it stands outside the (site) layout. Search and the audio player are the site's own. */
export default async function Layout({ children }: { children: React.ReactNode }) {
  const [saved, simple] = await Promise.all([getSavedMenus(), getSimpleCfg()]);
  return (
    <MenusProvider saved={saved} simple={simple}>
      {children}
      <SearchPalette />
      <AudioPlayer />
      <Announcement />
    </MenusProvider>
  );
}
