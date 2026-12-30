import { TimelineIcon } from "@/components/timeline-icon";
/* Website menus that editors can change in the Studio. Icons are stored by name. */
import { createElement } from "react";
import type { LucideIcon } from "lucide-react";
import { UserRound,BookMarked,Feather,ScrollText,Clock,CalendarDays,Flower2,PlayCircle,NotebookPen,Notebook,Crown,GitBranch,Mail,Handshake,Users,IdCard,Sunset,Landmark,Sparkles,Building2,Home,Star,Image,Heart,Gift,Package,Headphones,Clapperboard,Music,BookOpen,FileText,Newspaper,Languages,Quote,Droplet,Lightbulb,BookHeart,MessageCircleQuestion,ListChecks,HandHeart,Library,Network,BookA,MapPin,CalendarRange,Users2,ArrowDownAZ,Info,HeartHandshake,MessageCircle,Phone,Globe,Archive,Megaphone,Map,Compass,Sunrise,Search,ShieldCheck,Accessibility,ListTree,Type,Download,Smartphone,GraduationCap,ExternalLink,Youtube, Video, Mic, Radio, Calendar, Bell, Book, Layers, Flame, Leaf, Sun, Moon, Tv, Camera, PenLine, Bookmark, Folder, Monitor, TabletSmartphone } from "lucide-react";
import { GopalJiu } from "@/components/gopal-icon";
import { Lotus } from "@/components/lotus-icon";
import { MENUS, type NavMenu } from "./nav";

export const ICONS: Record<string, LucideIcon> = { Lotus: Lotus as unknown as LucideIcon, GopalJiu: GopalJiu as unknown as LucideIcon, Timeline: TimelineIcon as unknown as LucideIcon, UserRound,BookMarked,Feather,ScrollText,Clock,CalendarDays,Flower2,PlayCircle,NotebookPen,Notebook,Crown,GitBranch,Mail,Handshake,Users,IdCard,Sunset,Landmark,Sparkles,Building2,Home,Star,Image,Heart,Gift,Package,Headphones,Clapperboard,Music,BookOpen,FileText,Newspaper,Languages,Quote,Droplet,Lightbulb,BookHeart,MessageCircleQuestion,ListChecks,HandHeart,Library,Network,BookA,MapPin,CalendarRange,Users2,ArrowDownAZ,Info,HeartHandshake,MessageCircle,Phone,Globe,Archive,Megaphone,Map,Compass,Sunrise,Search,ShieldCheck,Accessibility,ListTree,Type,Download,Smartphone,GraduationCap,ExternalLink,Youtube, Video, Mic, Radio, Calendar, Bell, Book, Layers, Flame, Leaf, Sun, Moon, Tv, Camera, PenLine, Bookmark, Folder, Monitor, TabletSmartphone };
/** An uploaded picture used as an icon. Stored as its address, e.g. /api/media/…  */
export const isImgIcon = (v?: string) => !!v && /^(\/|https?:)/.test(v);
const imgCache = new globalThis.Map<string, LucideIcon>();
export function imgIcon(src: string): LucideIcon {
  if (!imgCache.has(src)) {
    const C = ({ size = 18, className = "" }: { size?: number | string; className?: string }) => createElement("img", { src, alt: "", width: size, height: size, className: `${className} object-contain`, style: { width: size, height: size } });
    imgCache.set(src, C as unknown as LucideIcon);
  }
  return imgCache.get(src)!;
}
const iconOf = (v: string, fallback: LucideIcon) => (isImgIcon(v) ? imgIcon(v) : ICONS[v] || fallback);
const nameOf = (c: unknown) => [...imgCache.entries()].find(([, v]) => v === c)?.[0] || Object.entries(ICONS).find(([, v]) => v === c)?.[0] || "FileText";

export type MenuLinkJ = { href: string; label: string; desc: string; icon: string; soon?: boolean; hidden?: boolean };
export type MenuJ = { key: string; label: string; href: string; icon: string; intro: string; allLabel?: string; hidden?: boolean; groups: { title: string; links: MenuLinkJ[] }[] };

/** Menus that are generated (languages) are not edited here. */
export const EDITABLE = (m: NavMenu) => m.key !== "translations";

export function toJson(menus: NavMenu[] = MENUS): MenuJ[] {
  return menus.filter(EDITABLE).map((m) => ({ key: m.key, label: m.label, href: m.href, icon: nameOf(m.icon), intro: m.intro, allLabel: m.allLabel,
    groups: m.groups.map((g) => ({ title: g.title, links: g.links.map((l) => ({ href: l.href, label: l.label, desc: l.desc, icon: nameOf(l.icon), soon: l.soon })) })) }));
}

/** Applies saved menus over the built-in ones, keeping layout options and generated menus. */
/** Menus switched off for now (translations come later). */
export const HIDDEN_MENUS = ["translations"];
export function hydrate(saved: MenuJ[] | null | undefined): NavMenu[] {
  const base0 = MENUS.filter((m) => !HIDDEN_MENUS.includes(m.key));
  if (!saved?.length) return base0;
  return base0.flatMap((base) => {
    if (!EDITABLE(base)) return [base];
    const s = saved.find((x) => x.key === base.key); if (!s) return [base];
    if (s.hidden) return [];
    return [{ ...base, label: s.label || base.label, href: s.href || base.href, icon: iconOf(s.icon, base.icon), intro: s.intro ?? base.intro, allLabel: s.allLabel || base.allLabel,
      groups: s.groups.map((g) => ({ title: g.title, links: g.links.filter((l) => !l.hidden).map((l) => (l.href === "/gurudeva/diaries" && /short/i.test(l.desc || "") ? { href: l.href, label: l.label, desc: "His prayers to Śrī Gopāl Jiu", icon: ICONS.NotebookPen || iconOf(l.icon, ICONS.FileText), soon: l.soon } : { href: l.href, label: l.label, desc: l.desc, icon: iconOf(l.icon, ICONS.FileText), soon: l.href === "/teachings/articles" ? false : l.soon })) })) }];
  });
}
