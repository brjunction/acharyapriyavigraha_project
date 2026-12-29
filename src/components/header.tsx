"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, Search, X } from "lucide-react";
import type { NavGroup, NavMenu } from "@/lib/nav";
import { useMenus } from "./menus-context";
import { usePrefs } from "./providers";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="logo-link flex items-center" aria-label="Taptajivanam home"
      onClick={(e) => { if (window.location.pathname === "/") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } }}>
      <span className={`logo-word ${compact ? "text-[20px]" : "text-[22px] sm:text-[24px]"}`}>Taptajivanam</span>
    </Link>
  );
}

const hit = (path: string, href: string) => href !== "/" && (path === href || path.startsWith(href + "/"));
/** The menu link for the page being read: the closest match, so /about/contact marks Contact and not About as well. */
function currentHref(path: string, menus: NavMenu[]) {
  return menus.flatMap((m) => m.groups.flatMap((g) => g.links)).map((l) => l.href).filter((h) => hit(path, h)).sort((a, b) => b.length - a.length)[0];
}
const holds = (m: NavMenu, path: string, here?: string) => (here ? m.groups.some((g) => g.links.some((l) => l.href === here)) : hit(path, m.href));
const extOf = (h: string) => (h.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});
const size = (m: NavMenu) => m.groups.reduce((n, g) => n + g.links.length, 0);

/** The laptop menu's columns: a long section takes two, and two short ones share one. */
function columnsOf(menus: NavMenu[]) {
  const cols: { menus: NavMenu[]; span: 1 | 2 }[] = [];
  for (const m of menus) {
    const last = cols.at(-1);
    if (last?.span === 1 && last.menus.length === 1 && size(last.menus[0]) <= 8 && size(m) <= 8) last.menus.push(m);
    else cols.push({ menus: [m], span: size(m) > 14 ? 2 : 1 });
  }
  return cols;
}

function Group({ g, here, onNavigate, phone = false }: { g: NavGroup; here?: string; onNavigate: () => void; phone?: boolean }) {
  return (
    <div className={`break-inside-avoid ${phone ? "pb-3" : "pb-2.5"}`}>
      <p className={`px-2 text-saffron ${phone ? "pb-0.5 pt-1 text-[15.5px]" : "text-[15px]"}`}>{g.title}</p>
      <ul>
        {g.links.map((l) => (
          <li key={l.href + l.label}>
            <Link href={l.href} {...extOf(l.href)} onClick={onNavigate} aria-current={l.href === here ? "page" : undefined}
              className={`flex items-center rounded-md px-2 leading-[1.25] transition-colors hover:bg-saffron-tint hover:text-saffron ${phone ? "min-h-10 py-1.5 text-[17px]" : "py-[4px] text-[16.5px]"} ${l.href === here ? "bg-saffron-soft text-saffron" : "text-ink"}`}>{l.label}</Link>
          </li>))}
      </ul>
    </div>
  );
}

/** Laptop: the whole menu at once. The section the mouse is on is softly marked. */
function Panel({ menus, active, here, onNavigate }: { menus: NavMenu[]; active: string; here?: string; onNavigate: () => void }) {
  const cols = columnsOf(menus);
  return (
    <div className="mega-enter max-h-[calc(100dvh-80px)] overflow-y-auto rounded-2xl border border-line bg-surface p-3 shadow-[var(--shadow-lg)]">
      <div className="grid gap-1" style={{ gridTemplateColumns: cols.map((c) => `minmax(0, ${c.span}fr)`).join(" ") }}>
        {cols.map((c) => (
          <div key={c.menus[0].key} className="flex flex-col gap-1">
            {c.menus.map((m) => (
              <section key={m.key} className={`flex-1 rounded-xl px-2 pb-1 pt-3 transition-colors ${active === m.key ? "bg-page" : ""}`}>
                <h2 className="mb-2 px-2"><Link href={m.href} onClick={onNavigate} className="text-[20px] font-bold leading-tight text-ink hover:text-saffron">{m.label}</Link></h2>
                <div className={c.span === 2 ? "columns-2 gap-2" : ""}>{m.groups.map((g) => <Group key={g.title} g={g} here={here} onNavigate={onNavigate} />)}</div>
              </section>))}
          </div>))}
      </div>
    </div>
  );
}

/** Phone: the whole menu on one page, two columns of names. Nothing to open or close. */
function MobileMenu({ menus, here, onClose }: { menus: NavMenu[]; here?: string; onClose: () => void }) {
  const { setSearch } = usePrefs();
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeBtn.current?.focus(); }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[100] flex flex-col bg-surface font-reading-serif lg:hidden">
      <div className="flex h-[52px] shrink-0 items-center justify-between bg-[#853500] px-4 sm:h-[58px] sm:px-6">
        <Logo />
        <button ref={closeBtn} onClick={onClose} aria-label="Close menu" className="-mr-2 flex size-11 items-center justify-center rounded-full text-white"><X size={24} strokeWidth={1.8} /></button>
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto overscroll-contain px-3 pb-10 pt-4 sm:px-6">
        <button onClick={() => { onClose(); setSearch(true); }} className="mb-4 flex h-12 w-full items-center gap-3 rounded-xl border border-line bg-page px-4 text-left text-[17px] text-ink-3"><Search size={18} />Search the archive</button>
        {menus.map((m) => (
          <section key={m.key} className="border-t border-line pt-3 first-of-type:border-t-0 first-of-type:pt-0">
            <h2 className="mb-1 px-2"><Link href={m.href} onClick={onClose} className="flex min-h-10 items-center text-[21px] font-bold text-ink">{m.label}</Link></h2>
            <div className="columns-2 gap-2 sm:columns-3">{m.groups.map((g) => <Group key={g.title} g={g} here={here} onNavigate={onClose} phone />)}</div>
          </section>))}
      </nav>
    </div>,
    document.body,
  );
}

export function Header() {
  const path = usePathname();
  const menus = useMenus();
  const here = currentHref(path, menus);
  const { setSearch } = usePrefs();
  const [active, setActive] = useState<string | null>(null);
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
  const stay = () => { if (timer.current) clearTimeout(timer.current); };

  return (
    <header className="site-header sticky top-0 z-50 font-reading-serif">
      <div className={`relative bg-[#853500] transition-shadow ${scrolled ? "shadow-[0_6px_24px_-14px_rgba(60,30,10,0.6)]" : ""}`}>
        <div className="mx-auto flex h-[52px] max-w-[1320px] items-center justify-between gap-3 px-4 sm:h-[58px] sm:px-6">
          <Logo />
          <nav className="hidden lg:block" aria-label="Main" data-site-menu
            onPointerEnter={(e) => { if (e.pointerType === "mouse") stay(); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") { stay(); timer.current = setTimeout(() => setActive(null), 180); } }}
            onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setActive(null); }}>
            <ul className="flex items-center gap-1 xl:gap-2">
              {menus.map((m) => { const on = active === m.key; return (
                <li key={m.key}>
                  {/* the mouse has already opened it: the first click keeps it open instead of closing it */}
                  <button aria-expanded={on} aria-controls="site-menu" onPointerEnter={(e) => { if (e.pointerType !== "mouse") return; if (!on) hovered.current = true; setActive(m.key); }}
                    onClick={() => { setActive(on && !hovered.current ? null : m.key); hovered.current = false; }}
                    className={`relative flex h-10 items-center whitespace-nowrap rounded-lg px-3 text-[18px] text-white transition-colors xl:px-4 xl:text-[19px] ${on ? "bg-white/15" : ""}`}>
                    {m.label}
                    {holds(m, path, here) && <span aria-hidden className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#f3c98b] xl:inset-x-4" />}
                  </button>
                </li>); })}
            </ul>
            {active && (
              <div id="site-menu" className="absolute left-1/2 top-full w-[min(1272px,calc(100vw-2rem))] -translate-x-1/2 pt-2">
                <Panel menus={menus} active={active} here={here} onNavigate={() => setActive(null)} />
              </div>)}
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
