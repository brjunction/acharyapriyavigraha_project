"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { siteMenus, type SiteMenu, type SiteMenuGroup } from "@/lib/simple-nav";
import { useSimpleCfg } from "./menus-context";
import { usePrefs } from "./providers";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="logo-link group flex items-center" aria-label="Taptajīvanam home"
      onClick={(e) => { if (window.location.pathname === "/") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } }}>
      <span className="logo-medal relative z-10 flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo.png" alt="" className="h-full w-full rounded-full object-cover" /></span>
      {!compact && <span className="logo-box -ml-3.5 py-[5px] pl-5 pr-3.5 text-[13.5px] font-bold leading-none tracking-[-0.02em] text-ink">Taptajīvanam</span>}
    </Link>
  );
}

const hit = (path: string, href: string) => href !== "/" && (path === href || path.startsWith(href + "/"));
/** The menu link for the page being read: the closest match, so /about/contact marks Contact and not About as well. */
function currentHref(path: string, menus: SiteMenu[]) {
  return menus.flatMap((m) => m.groups.flatMap((g) => g.links)).map((l) => l.href).filter((h) => hit(path, h)).sort((a, b) => b.length - a.length)[0];
}
const holds = (m: SiteMenu, href?: string) => !!href && m.groups.some((g) => g.links.some((l) => l.href === href));
const extOf = (h: string) => (h.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});

/** Laptop: a photo with the section's name, and the pages beside it in plain columns. */
function Panel({ menu, here, onNavigate }: { menu: SiteMenu; here?: string; onNavigate: () => void }) {
  return (
    <div className="mega-enter flex overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-lg)]">
      <Link href={menu.href} onClick={onNavigate} className="group relative w-[200px] shrink-0 overflow-hidden bg-band">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={menu.photo} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: menu.pos }} />
        <span className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3.5 pt-12 text-[16px] leading-tight text-white">{menu.all}<ArrowRight size={15} className="shrink-0 transition-transform group-hover:translate-x-0.5" /></span>
      </Link>
      <div className="flex min-h-[230px] flex-1 gap-3 p-4">
        {menu.groups.map((g) => (
          <div key={g.title} className="min-w-0 flex-1">
            {g.title && <p className="px-3 pb-1 pt-1 text-[14.5px] text-saffron">{g.title}</p>}
            <ul>
              {g.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} {...extOf(l.href)} onClick={onNavigate} aria-current={l.href === here ? "page" : undefined}
                    className={`block rounded-lg px-3 py-[7px] text-[17px] leading-snug transition-colors hover:bg-saffron-tint hover:text-saffron ${l.href === here ? "bg-saffron-soft text-saffron" : "text-ink"}`}>{l.label}</Link>
                </li>))}
            </ul>
          </div>))}
      </div>
    </div>
  );
}

/** Phone: a group of pages. A long group stays folded until it is tapped, so the list never runs on. */
function MobileGroup({ g, here, onClose }: { g: SiteMenuGroup; here?: string; onClose: () => void }) {
  const long = g.links.length > 6 && !!g.title;
  const [open, setOpen] = useState(!long || g.links.some((l) => l.href === here));
  return (
    <div className="pb-2">
      {long ? (
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-11 w-full items-center justify-between px-3 text-left text-[16px] text-saffron">{g.title}<ChevronDown size={18} className={`transition-transform ${open ? "rotate-180" : ""}`} /></button>
      ) : g.title && <p className="px-3 pb-0.5 pt-2 text-[16px] text-saffron">{g.title}</p>}
      {open && g.links.map((l) => (
        <Link key={l.href + l.label} href={l.href} {...extOf(l.href)} onClick={onClose} aria-current={l.href === here ? "page" : undefined}
          className={`flex min-h-11 items-center rounded-lg px-3 py-2 text-[18px] leading-snug active:bg-saffron-tint ${l.href === here ? "bg-saffron-soft text-saffron" : "text-ink"}`}>{l.label}</Link>))}
    </div>
  );
}

/** Phone: the four sections on one screen; a tap opens one in place and folds the others. */
function MobileMenu({ menus, here, onClose }: { menus: SiteMenu[]; here?: string; onClose: () => void }) {
  const { setSearch } = usePrefs();
  const [open, setOpen] = useState<string | null>(() => menus.find((m) => holds(m, here))?.key ?? null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeBtn.current?.focus(); }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[100] flex flex-col bg-surface font-reading-serif lg:hidden">
      <div className="flex h-[52px] shrink-0 items-center justify-between bg-[#853500] px-4 sm:h-[58px] sm:px-6">
        <Logo />
        <button ref={closeBtn} onClick={onClose} aria-label="Close menu" className="-mr-2 flex size-11 items-center justify-center rounded-full text-white"><X size={24} strokeWidth={1.8} /></button>
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto overscroll-contain px-4 pb-10 pt-4 sm:px-6">
        <button onClick={() => { onClose(); setSearch(true); }} className="mb-2 flex h-12 w-full items-center gap-3 rounded-xl border border-line bg-page px-4 text-left text-[17px] text-ink-3"><Search size={18} />Search the archive</button>
        {menus.map((m) => { const on = open === m.key; return (
          <div key={m.key} className="border-b border-line">
            <button onClick={() => setOpen(on ? null : m.key)} aria-expanded={on} className={`flex min-h-[60px] w-full items-center justify-between px-1 text-left text-[21px] ${on ? "text-saffron" : "text-ink"}`}>{m.label}<ChevronDown size={21} className={`shrink-0 text-ink-3 transition-transform ${on ? "rotate-180" : ""}`} /></button>
            {on && <div className="pb-3">
              {m.groups.map((g) => <MobileGroup key={g.title} g={g} here={here} onClose={onClose} />)}
              <Link href={m.href} onClick={onClose} className="flex min-h-11 items-center gap-1.5 px-3 text-[16px] text-ink-2">{m.all}<ArrowRight size={16} /></Link>
            </div>}
          </div>); })}
      </nav>
    </div>,
    document.body,
  );
}

export function Header() {
  const path = usePathname();
  const menus = siteMenus(useSimpleCfg());
  const here = currentHref(path, menus);
  const { setSearch } = usePrefs();
  const [active, setActive] = useState<string | null>(null);
  const [left, setLeft] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hovered = useRef(false);

  useEffect(() => { setActive(null); setMobile(false); }, [path]);
  useEffect(() => { document.body.style.overflow = mobile ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [mobile]);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 8); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => {
    if (!active && !mobile) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setActive(null); setMobile(false); } };
    const away = (e: PointerEvent) => { if (!(e.target as Element).closest?.("[data-site-menu]")) setActive(null); };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", away);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); };
  }, [active, mobile]);

  const widthOf = (m: SiteMenu) => 200 + 32 + m.groups.length * (m.groups.length > 1 ? 232 : 260);
  const stay = () => { if (timer.current) clearTimeout(timer.current); };
  // The panel opens under its own word, and is kept inside the window.
  const show = (m: SiteMenu, item: HTMLElement) => {
    stay(); const r = item.getBoundingClientRect(); const w = widthOf(m);
    setLeft(Math.max(16, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - 16))); setActive(m.key);
  };

  return (
    <header className="site-header sticky top-0 z-50 font-reading-serif">
      <div className={`relative bg-[#853500] transition-shadow ${scrolled ? "shadow-[0_6px_24px_-14px_rgba(60,30,10,0.6)]" : ""}`}>
        <div className="mx-auto flex h-[52px] max-w-[1320px] items-center justify-between gap-3 px-4 sm:h-[58px] sm:px-6">
          <Logo />
          <nav className="hidden lg:block" aria-label="Main">
            <ul className="flex items-center gap-1 xl:gap-3">
              {menus.map((m) => { const on = active === m.key; return (
                <li key={m.key} data-site-menu
                  onPointerEnter={(e) => { if (e.pointerType !== "mouse") return; if (!on) hovered.current = true; show(m, e.currentTarget); }}
                  onPointerLeave={(e) => { if (e.pointerType === "mouse") { stay(); timer.current = setTimeout(() => setActive(null), 180); } }}
                  onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setActive((a) => (a === m.key ? null : a)); }}>
                  {/* the mouse has already opened it: the first click keeps it open instead of closing it */}
                  <button aria-expanded={on} onClick={(e) => { if (on && !hovered.current) setActive(null); else show(m, e.currentTarget.parentElement!); hovered.current = false; }}
                    className={`relative flex h-10 items-center gap-1 whitespace-nowrap rounded-lg px-3 text-[18px] text-white transition-colors xl:text-[19px] ${on ? "bg-white/15" : ""}`}>
                    {m.label}<ChevronDown size={15} className={`opacity-70 transition-transform ${on ? "rotate-180" : ""}`} />
                    {holds(m, here) && <span aria-hidden className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#f3c98b]" />}
                  </button>
                  {on && (
                    <div className="absolute top-full pt-2" style={{ left, width: widthOf(m), maxWidth: "calc(100vw - 2rem)" }}>
                      <Panel menu={m} here={here} onNavigate={() => setActive(null)} />
                    </div>)}
                </li>); })}
            </ul>
          </nav>
          <div className="flex items-center gap-1">
            <button onClick={() => setSearch(true)} aria-label="Search" title="Search (Ctrl K)" className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-[18px] text-white transition-colors hover:bg-white/15 lg:h-10 lg:px-3 xl:text-[19px]"><Search size={20} strokeWidth={1.8} /><span className="hidden xl:inline">Search</span></button>
            <button onClick={() => setMobile(true)} aria-label="Open menu" className="-mr-2 flex h-11 items-center gap-2 rounded-lg px-2 text-[18px] text-white lg:hidden"><Menu size={22} strokeWidth={1.8} />Menu</button>
          </div>
        </div>
      </div>
      {mobile && <MobileMenu menus={menus} here={here} onClose={() => setMobile(false)} />}
    </header>
  );
}
