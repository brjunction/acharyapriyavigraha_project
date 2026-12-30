import type { LucideIcon } from "lucide-react";
import { Wrench, Download, Headphones, BookOpen, Info, Network, Languages, LayoutGrid, Image, GitBranch, Building2, Quote, Clapperboard, Smartphone, ScrollText, Globe, Megaphone, UserRound, Sparkles } from "lucide-react";
import { Lotus } from "@/components/lotus-icon";
import { ICONS, isImgIcon } from "./menus";
import type { NavLink, NavMenu } from "./nav";

/** The Simple menu: four plain sections for elderly visitors. Built from the full (Advanced) menus,
 *  so every page stays reachable — nothing is left out, only arranged more simply. */
export type SimpleLink = { href: string; label: string; icon: LucideIcon; img?: string; pos?: string; note?: string; group?: string };
export type SimpleGroup = { title: string; links: SimpleLink[] };
export type SimpleTab = { title: string; acc: string; items: SimpleLink[]; icon: LucideIcon; img?: string; pos?: string };
export type SimpleMenu = { key: string; label: string; intro: string; href: string; accent: string; icon: LucideIcon; img?: string; featured: SimpleLink[]; groups: SimpleGroup[]; all: SimpleLink[]; tabs: SimpleTab[] };

/** What editors can change in the Studio (Website menus → Simple menu). Icons are an icon name or a picture address. */
export type SimpleFeaturedJ = { href: string; label: string; note?: string; icon?: string; group?: string };
export type SimpleSectionJ = { label?: string; intro?: string; icon?: string; featured?: SimpleFeaturedJ[] };
export type SimpleCfg = Record<string, SimpleSectionJ>;

export const SIMPLE_DEFAULTS: { key: string; label: string; intro: string; icon: string; accent: string; featured: SimpleFeaturedJ[] }[] = [
  { key: "gurudeva", label: "Śrīla Gurudeva", intro: "His life, his diary, his photos", icon: "Lotus", accent: "saffron", featured: [
    // Names and order are the owner's list, the same as in the Advanced menu; its Projects are added from there.
    { group: "His Life", href: "/gurudeva/who-is-srila-gurudeva", label: "Who is Śrīla Gurudeva?", note: "His life and biographies", icon: "/photos/gurudeva-portrait.webp" },
    { group: "His Life", href: "/gurudeva/radha-gopal-jiu", label: "His Beloved Deity", note: "Śrī Śrī Rādhā-Gopāl Jiu", icon: "/photos/menu-gopal-jiu.webp" },
    { group: "His Life", href: "/gurudeva/diaries", label: "His Diary", note: "His prayers to Śrī Gopāl Jiu", icon: "/photos/gurudeva-writing.webp" },
    { group: "His Life", href: "/gurudeva/timeline", label: "Life Timeline", note: "His life, year by year", icon: "Timeline" },
    { group: "His Life", href: "/gurudeva/on-this-day", label: "On this day", note: "His life and lectures on today’s date", icon: "CalendarHeart" },
    { group: "Meditation", href: "/gurudeva/gallery", label: "Gallery", note: "Portraits, festivals, travels", icon: "/photos/menu-gallery.webp" },
    { group: "Meditation", href: "/gurudeva/smriti-bhavan", label: "Smṛti Bhavan", note: "Everything related to him", icon: "/photos/menu/smriti.webp" },
    { group: "Meditation", href: "/gurudeva/pastimes-and-glorifications", label: "Pastimes & Glorifications", note: "Those who knew him remember him", icon: "/photos/menu-glorified.webp" },
    { group: "Lineage & Disciples", href: "/gurudeva/guru-parampara", label: "Guru Paramparā", note: "The disciplic succession", icon: "GitBranch" },
    { group: "Lineage & Disciples", href: "/gurudeva/srila-prabhupada", label: "Śrīla Prabhupāda", note: "His beloved spiritual master", icon: "/photos/menu-prabhupada.webp" },
    { group: "Lineage & Disciples", href: "/gurudeva/disciples", label: "Disciples", note: "His initiated disciples", icon: "IdCard" },
    { group: "Lineage & Disciples", href: "/gurudeva/letters", label: "Letters", note: "With Śrīla Prabhupāda and others", icon: "Mail" },
    { group: "Projects", href: "/gurudeva/iskcon-bhubaneswar", label: "ISKCON Bhubaneswar", note: "From a mud hut to Śrī Śrī Kṛṣṇa-Balarāma", icon: "/photos/menu-bhubaneswar.webp" }] },
  { key: "listen", label: "Listen & Watch", intro: "His lectures, videos and kīrtanas", icon: "Headphones", accent: "teal", featured: [
    { group: "Listen", href: "/teachings/audio", label: "Audio lectures", note: "Every recorded lecture, remastered", icon: "Headphones" },
    { group: "Listen", href: "/teachings/kirtans", label: "Kīrtanas & bhajanas", note: "Songs he sang and led", icon: "Music" },
    { group: "Listen", href: "/teachings/radio", label: "24-hour Radio", note: "Lectures and bhajanas, day and night", icon: "Radio" },
    { group: "Watch", href: "/teachings/videos", label: "Videos", note: "His lectures and moments on video", icon: "Clapperboard" },
 ] },
  { key: "read", label: "Read", intro: "Books, quotes and tattva", icon: "BookOpen", accent: "indigo", featured: [
    { group: "Read", href: "/teachings/books", label: "Books", note: "Publications on his teachings", icon: "BookOpen" },
    { group: "Read", href: "/teachings/magazines", label: "Magazines", note: "Gopāl Jiu magazine and more", icon: "Newspaper" },
    { group: "Read", href: "/teachings/articles", label: "Articles", note: "Essays by author and series", icon: "FileText" },
    { group: "His words", href: "/teachings/quotes", label: "Quotes", note: "By subject, with source", icon: "Quote" },
    { group: "His words", href: "/teachings/instructions", label: "Instructions", note: "Guidance for sādhana and life", icon: "ListChecks" },
    { group: "His words", href: "/teachings/stories", label: "Stories", note: "Stories he told", icon: "BookHeart" },
    { group: "Tattva", href: "/tattva", label: "Tattva", note: "Every subject of his teachings, topic by topic", icon: "Network" }] },
  { key: "about", label: "About", intro: "The archive, news, downloads, contact", icon: "Info", accent: "rose", featured: [
    { group: "Taptajīvanam", href: "/about", label: "About this website", note: "Why and how this archive exists", icon: "Archive" },
    { group: "Taptajīvanam", href: "/about/founder", label: "Śrīla Guru Mahārāja", note: "Founder of Taptajīvanam", icon: "/photos/haladhara-sm.webp" },
    { group: "Taptajīvanam", href: "/thank-list", label: "Our Thank List", note: "Everyone who built this archive", icon: "HeartHandshake" },
    { group: "Taptajīvanam", href: "/about/contact", label: "Contact", note: "Write to us or call", icon: "Phone" }] },
];
/** The picture or icon of each group in the Simple menu. */
const TAB_ICON: Record<string, LucideIcon> = { Tools: Wrench, Downloads: Download, "Paramparā protection": GitBranch, "Elsewhere online": Globe,  "Apps & links": Smartphone, "His Life": UserRound, Meditation: Image, "Lineage & Disciples": GitBranch, Projects: Building2, Read: BookOpen, "His words": Quote, Listen: Headphones, Watch: Clapperboard, About: Info, "Taptajīvanam": Info, "Tools & downloads": Wrench, "News & Updates": Megaphone };
/** Where to centre each photo, so no head is cut. */
const POS: Record<string, string> = { "/photos/gurudeva-writing.webp": "18% 22%", "/photos/menu-seated-1.webp": "50% 30%", "/photos/menu-garland.webp": "50% 25%", "/photos/gurudeva-portrait.webp": "50% 30%" };
/** A group’s own picture, where it is not that of its first page. */
const TAB_IMG: Record<string, string> = { Meditation: "/photos/menu-garland.webp" };
/** A group’s own colour, where it does not follow the order below. */
const TAB_ACC: Record<string, string> = { "News & Updates": "leaf", Downloads: "saffron" };
/** The picture of every other page in the menus, by address (files in public/photos/menu). Both views use them. */
const PIC: Record<string, string> = {
  "/gurudeva/timeline": "timeline", "/gurudeva/on-this-day": "on-this-day", "/gurudeva/smriti-bhavan": "smriti", "/gurudeva/guru-parampara": "parampara", "/gurudeva/disciples": "disciples", "/gurudeva/letters": "letters",
  "/gurudeva/iskcon-gadei-giri": "gadei-giri", "/gurudeva/iskcon-pattamundai": "pattamundai", "/gurudeva/iskcon-vrajapali": "vrajapali", "/gurudeva/iskcon-jantaribol": "jantaribol", "/gurudeva/iskcon-jagatsinghpur": "jagatsinghpur", "/gurudeva/atala-goshala": "goshala",
  "/teachings/audio": "audio", "/teachings/videos": "videos", "/teachings/kirtans": "kirtans", "/teachings/radio": "radio", "/teachings/books": "books", "/teachings/magazines": "magazines", "/teachings/articles": "articles",
  "/teachings/desires": "desires", "/teachings/instructions": "instructions", "/teachings/quotes": "quotes", "/teachings/verses": "verses", "/teachings/nectar-drops": "nectar", "/teachings/stories": "stories",
  "/tattva": "tattva", "/tattva/guru-tattva": "guru", "/tattva/bhakti": "bhakti", "/tattva/krsna-tattva": "krsna", "/tattva/gaura-tattva": "gaura", "/tattva/jiva-tattva": "jiva", "/tattva/obstacles-on-the-path": "obstacles",
  "/tattva/index/verses": "verse-index", "/tattva/index/people": "people", "/tattva/index/places": "places", "/tattva/index/years": "years", "/tattva/index/glossary": "glossary", "/tattva/index/a-z": "az",
  "/resources/updates": "updates", "/resources/announcements": "announcements", "/resources/programmes": "programmes", "/resources/vaishnava-calendar": "calendar",
  "/resources/mobile-app": "android", "/resources/downloads#android": "android", "/resources/downloads#windows": "windows", "/resources/downloads#ios": "ios",
  "/about": "about", "/thank-list": "thanks", "/about/contact": "contact",
};
/** The picture of a page, if it has one; the opened Advanced menus use the same ones. */
export function pictureOf(href: string): { img: string; pos?: string } | undefined {
  if (PIC[href]) return { img: `/photos/menu/${PIC[href]}.webp` };
  for (const m of SIMPLE_DEFAULTS) { const f = m.featured.find((x) => x.href === href); if (f && isImgIcon(f.icon)) return { img: f.icon!, pos: POS[f.icon!] }; }
}
/** Colours for the groups inside a Simple menu, in order. */
export const GROUP_ACC = ["saffron", "rose", "teal", "indigo", "leaf", "gold", "plum"];
export function groupsOf(m: SimpleMenu): { title: string; acc: string; items: SimpleLink[] }[] {
  const out: { title: string; acc: string; items: SimpleLink[] }[] = [];
  for (const f of m.featured) { const t = f.group || ""; let g = out.find((x) => x.title === t); if (!g) { g = { title: t, acc: out.length === 0 ? m.accent : GROUP_ACC.filter((a) => a !== m.accent)[(out.length - 1) % 6], items: [] }; out.push(g); } g.items.push(f); }
  return out;
}
/** Where “See everything” goes in the Advanced menu. */
export const ADV_KEY: Record<string, string> = { gurudeva: "gurudeva", listen: "teachings", read: "teachings", about: "about" };
const FALLBACK: Record<string, LucideIcon> = { gurudeva: Lotus as unknown as LucideIcon, listen: Headphones, read: BookOpen, about: Info };
const pick = (v: string | undefined, fb: LucideIcon): { icon: LucideIcon; img?: string } => (isImgIcon(v) ? { icon: fb, img: v } : { icon: (v && ICONS[v]) || fb });

export function simpleMenus(menus: NavMenu[], cfg?: SimpleCfg | null): SimpleMenu[] {
  const m = (k: string) => menus.find((x) => x.key === k);
  const groups = (k: string) => (m(k)?.groups ?? []).flatMap((g) => g.links);
  const top = (k: string, label?: string): NavLink[] => { const x = m(k); return x ? [{ href: x.href, label: label ?? x.allLabel ?? x.label, desc: "", icon: x.icon }] : []; };
  const teach = m("teachings")?.groups ?? [];
  // Teachings groups not named "Hear & watch" go to Read, so a group added later is never lost.
  const listenTeach = teach.filter((g) => g.title === "Hear & watch").flatMap((g) => g.links);
  const G = (k: string, only?: string[]) => (m(k)?.groups ?? []).filter((g) => !only || only.includes(g.title));
  const T = (title: string, links: NavLink[]) => ({ title, links });
  const GROUPS: Record<string, { title: string; links: NavLink[] }[]> = {
    gurudeva: G("gurudeva"),
    // Watch opens Videos directly; the YouTube channels are reached from the Videos page itself.
    listen: [T("Hear & watch", listenTeach)],
    // Tattva is one card only; its topics open on the Tattva page.
    read: [...teach.filter((g) => g.title !== "Hear & watch").map((g) => T(g.title, g.links.filter((l) => l.href !== "/teachings/transcriptions"))), T("Other languages", top("translations", "Translations"))],
    // About: three groups — the archive itself; news and updates; downloads.
    about: (() => { const ab = [...G("about"), ...G("resources")]; const by = (...t: string[]) => ab.filter((g) => t.includes(g.title)).flatMap((g) => g.links);
      return [T("Taptajīvanam", by("Taptajīvanam", "Connect")), T("News & Updates", by("News & Updates")), T("Downloads", by("Tools", "Downloads"))]; })(),
  };
  return SIMPLE_DEFAULTS.map((d) => {
    const c = cfg?.[d.key] || {};
    const iconOf = (href: string) => GROUPS[d.key].flatMap((g) => g.links).find((a) => a.href === href)?.icon;
    const feat = (c.featured?.length ? c.featured : d.featured).filter((f) => f.href && f.label && f.href !== "/teachings/transcriptions");
    const featured: SimpleLink[] = feat.map((f) => { const ic = pick(f.icon, iconOf(f.href) ?? (f.href === "/tattva" ? Network : f.href === "/translations" ? Languages : LayoutGrid)); return { href: f.href, label: f.label, note: f.note || undefined, group: f.group || undefined, ...ic, ...(ic.img ? { pos: POS[ic.img] } : pictureOf(f.href)) }; });
    const fh = new Set(featured.map((f) => f.href)); const seen = new Set<string>(fh);
    const groups: SimpleGroup[] = GROUPS[d.key].map((g) => ({ title: g.title, links: g.links.filter((l) => !seen.has(l.href) && seen.add(l.href)).map((l) => ({ href: l.href, label: l.label, icon: l.icon })) })).filter((g) => g.links.length);
    const href = d.key === "gurudeva" ? m("gurudeva")?.href || "/gurudeva" : d.key === "about" ? "/about" : "/teachings";
    // Tabs: the groups chosen in the dashboard, with every other page of the full menu added to the group it belongs with — so Simple has everything, a little at a time.
    const tabs: SimpleTab[] = [];
    const tabOf = (t: string) => { let x = tabs.find((y) => y.title === t); if (!x) { x = { title: t, acc: TAB_ACC[t] ?? (tabs.length === 0 ? d.accent : GROUP_ACC.filter((a) => a !== d.accent)[(tabs.length - 1) % 6]), items: [], icon: TAB_ICON[t] || Sparkles }; tabs.push(x); } return x; };
    featured.forEach((f) => tabOf(f.group || d.label).items.push(f));
    for (const g of GROUPS[d.key]) for (const l of g.links) {
      if (fh.has(l.href)) continue; fh.add(l.href);
      const mates = new Set(g.links.map((x) => x.href)); let best: SimpleTab | null = null; let n = 0;
      for (const t of tabs) { const k = t.items.filter((i) => mates.has(i.href)).length; if (k > n) { n = k; best = t; } }
      (best || tabOf(g.title)).items.push({ href: l.href, label: l.label, note: l.desc ? l.desc.split(" · ")[0] : undefined, icon: l.icon, ...pictureOf(l.href) });
    }
    // A group shows the photo of its first page when there is one (e.g. His life → Śrīla Gurudeva's portrait).
    for (const t of tabs) { const ph = t.items.find((x) => x.img); if (TAB_IMG[t.title]) { t.img = TAB_IMG[t.title]; t.pos = POS[t.img]; } else if (ph && t.items[0] === ph) { t.img = ph.img; t.pos = ph.pos; } }
    return { key: d.key, label: c.label || d.label, intro: c.intro || d.intro, href, accent: d.accent, ...pick(c.icon || d.icon, FALLBACK[d.key]), featured, groups, all: groups.flatMap((g) => g.links), tabs };
  });
}
