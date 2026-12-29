import { MenusProvider } from "@/components/menus-context";
import { getSavedMenus } from "@/lib/menus-server";
import { SearchPalette } from "@/components/search";
import { AudioPlayer } from "@/components/player/player";
import { Announcement } from "@/components/announcement";

/** The proposed home screen has its own bar and footer, so it stands outside the (site) layout. Search and the audio player are the site's own. */
export default async function Layout({ children }: { children: React.ReactNode }) {
  const saved = await getSavedMenus();
  return (
    <MenusProvider saved={saved}>
      {children}
      <SearchPalette />
      <AudioPlayer />
      <Announcement />
    </MenusProvider>
  );
}
