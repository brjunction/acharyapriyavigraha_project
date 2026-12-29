/** The website's menu, the same on phone and laptop: four sections, each a short list of page names.
 *  It is kept short on purpose. The complete list of pages lives in nav.ts and is shown on each section's own page. */
export type SiteMenuLink = { href: string; label: string };
export type SiteMenuGroup = { title: string; links: SiteMenuLink[] };
export type SiteMenu = { key: string; label: string; href: string; all: string; photo: string; pos: string; groups: SiteMenuGroup[] };

/** What editors can change in the Studio (Website menus). Saved under the setting "simple_menu". */
export type SimpleFeaturedJ = { href: string; label: string; group?: string };
export type SimpleSectionJ = { label?: string; photo?: string; featured?: SimpleFeaturedJ[] };
export type SimpleCfg = Record<string, SimpleSectionJ>;

type Section = { key: string; label: string; href: string; all: string; photo: string; pos: string; featured: SimpleFeaturedJ[] };
const inGroup = (group: string, links: [href: string, label: string][]): SimpleFeaturedJ[] => links.map(([href, label]) => ({ href, label, group }));

export const SIMPLE_DEFAULTS: Section[] = [
  { key: "gurudeva", label: "Śrīla Gurudeva", href: "/gurudeva", all: "Everything about him", photo: "/photos/menu-garland.webp", pos: "50% 25%", featured: [
    ...inGroup("His life", [
      ["/gurudeva/who-is-srila-gurudeva", "Who is Śrīla Gurudeva?"],
      ["/gurudeva/timeline", "Life timeline"],
      ["/gurudeva/diaries", "Devotional Diary"],
      ["/gurudeva/radha-gopal-jiu", "Śrī Gopāl Jiu"],
      ["/gurudeva/srila-prabhupada", "Śrīla Prabhupāda"],
    ]),
    ...inGroup("Remembrance", [
      ["/gurudeva/gallery", "Gallery"],
      ["/gurudeva/memories", "Memories & pastimes"],
      ["/gurudeva/disciples", "His disciples"],
      ["/gurudeva/letters", "Letters"],
      ["/gurudeva/places-of-remembrance", "Places of remembrance"],
      ["/gurudeva/smriti-bhavan", "Smṛti Bhavan"],
    ]),
    ...inGroup("Projects", [
      ["/gurudeva/his-places/iskcon-bhubaneswar", "ISKCON Bhubaneswar"],
      ["/gurudeva/his-places/iskcon-gadei-giri", "ISKCON Gadei Giri"],
      ["/gurudeva/his-places/iskcon-pattamundai", "ISKCON Pattamundai"],
      ["/gurudeva/his-places/iskcon-vrajapali", "ISKCON Vrajapali"],
      ["/gurudeva/his-places/iskcon-jantaribol", "ISKCON Jantaribol"],
      ["/gurudeva/his-places/iskcon-jagannath-singpur", "ISKCON Jagannath Singpur"],
      ["/gurudeva/his-places/atala-goshala", "Atala Goshala"],
    ]),
  ] },
  { key: "listen", label: "Listen & Watch", href: "/teachings", all: "All his teachings", photo: "/photos/menu-smile.webp", pos: "50% 30%", featured: inGroup("", [
    ["/teachings/audio", "Audio lectures"],
    ["/teachings/videos", "Videos"],
    ["/teachings/kirtans", "Kīrtanas & bhajanas"],
  ]) },
  { key: "read", label: "Read", href: "/teachings", all: "All his teachings", photo: "/photos/menu-library.webp", pos: "45% 60%", featured: inGroup("", [
    ["/teachings/books", "Books"],
    ["/teachings/magazines", "Magazines"],
    ["/teachings/articles", "Articles"],
    ["/teachings/quotes", "Quotes"],
    ["/tattva", "Teachings by subject"],
  ]) },
  { key: "about", label: "About", href: "/about", all: "About the archive", photo: "/photos/menu-marigold.webp", pos: "50% 40%", featured: [
    ...inGroup("Taptajīvanam", [
      ["/about", "About this website"],
      ["/about/founder", "Śrīla Guru Mahārāja"],
      ["/thank-list", "Our Thank List"],
      ["/about/contact", "Contact"],
    ]),
    ...inGroup("Tools", [
      ["/resources/vaishnava-calendar", "Calendar"],
      ["/resources/script-converter", "Script converter"],
      ["/webfolio", "Digital WebFolio"],
      ["/resources", "Downloads & news"],
    ]),
  ] },
];

/** The menu to show: the built-in one with the editors' changes over it. */
export function siteMenus(cfg?: SimpleCfg | null): SiteMenu[] {
  return SIMPLE_DEFAULTS.map(({ featured, ...d }) => {
    const c = cfg?.[d.key] ?? {};
    const groups: SiteMenuGroup[] = [];
    for (const f of c.featured?.length ? c.featured : featured) {
      if (!f.href || !f.label) continue;
      const title = f.group ?? "";
      let g = groups.find((x) => x.title === title);
      if (!g) groups.push((g = { title, links: [] }));
      g.links.push({ href: f.href, label: f.label });
    }
    return { ...d, label: c.label || d.label, photo: c.photo || d.photo, pos: c.photo ? "50% 30%" : d.pos, groups };
  });
}
