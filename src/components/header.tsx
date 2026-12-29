"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { ACCENT, type NavGroup, type NavMenu } from "@/lib/nav";
import { useMenus } from "./menus-context";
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
      <p className={`flex items-center gap-1.5 px-2 font-semibold text-[var(--acc)] ${phone ? "pb-0.5 pt-1 text-[12px]" : "pb-0.5 text-[11.5px]"}`}><span className="h-1 w-1 shrink-0 rounded-full bg-[var(--acc)]" />{g.title}</p>
      <ul>
        {g.links.map((l) => (
          <li key={l.href + l.label}>
            <Link href={l.href} {...extOf(l.href)} onClick={onNavigate} aria-current={l.href === here ? "page" : undefined}
              className={`flex items-center rounded-lg px-2 leading-snug transition-colors hover:bg-acc-soft hover:text-[var(--acc)] ${phone ? "min-h-10 py-1.5 text-[14px]" : "py-[4.5px] text-[13px]"} ${l.href === here ? "bg-acc-soft font-semibold text-[var(--acc)]" : "text-ink"}`}>{l.label}</Link>
          </li>))}
      </ul>
    </div>
  );
}

/** A section's name with its own icon and colour; opens the section's page. */
function SectionName({ m, onNavigate, phone = false }: { m: NavMenu; onNavigate: () => void; phone?: boolean }) {
  const I = m.icon;
  return (
    <h2 className="mb-2 px-1"><Link href={m.href} onClick={onNavigate} className={`group flex items-center gap-2.5 font-semibold tracking-[-0.01em] text-ink hover:text-[var(--acc)] ${phone ? "min-h-10 text-[17px]" : "text-[14.5px]"}`}>
      <span className={`flex shrink-0 items-center justify-center rounded-xl bg-acc-soft text-[var(--acc)] transition group-hover:bg-[var(--acc)] group-hover:text-white ${phone ? "size-9" : "size-8"}`}><I size={phone ? 18 : 16} strokeWidth={1.8} /></span>{m.label}
    </Link></h2>
  );
}

/** Laptop: the whole menu at once. The section the mouse is on is softly tinted in its own colour. */
function Panel({ menus, active, here, onNavigate }: { menus: NavMenu[]; active: string; here?: string; onNavigate: () => void }) {
  const cols = columnsOf(menus);
  return (
    <div className="mega-enter max-h-[calc(100dvh-80px)] overflow-y-auto rounded-3xl border border-line bg-surface p-3 shadow-[var(--shadow-lg)]">
      <div className="grid gap-2" style={{ gridTemplateColumns: cols.map((c) => `minmax(0, ${c.span}fr)`).join(" ") }}>
        {cols.map((c) => (
          <div key={c.menus[0].key} className="flex flex-col gap-2">
            {c.menus.map((m) => (
              <section key={m.key} className={`acc-${ACCENT[m.key]} flex-1 rounded-2xl px-2 pb-1 pt-3 transition-colors duration-200 ${active === m.key ? "bg-acc-tint" : ""}`}>
                <SectionName m={m} onNavigate={onNavigate} />
                <div className={c.span === 2 ? "columns-2 gap-2" : ""}>{m.groups.map((g) => <Group key={g.title} g={g} here={here} onNavigate={onNavigate} />)}</div>
              </section>))}
          </div>))}
      </div>
    </div>
  );
}

/** Phone: the whole menu on one page, each section in its own card and colour. Nothing to open or close. */
function MobileMenu({ menus, here, onClose }: { menus: NavMenu[]; here?: string; onClose: () => void }) {
  const { setSearch } = usePrefs();
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeBtn.current?.focus({ preventScroll: true }); }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[100] flex flex-col bg-surface lg:hidden">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
        <Logo />
        <button ref={closeBtn} onClick={onClose} aria-label="Close menu" className="-mr-2 flex size-11 items-center justify-center rounded-full text-ink hover:bg-band"><X size={22} strokeWidth={1.8} /></button>
      </div>
      <nav aria-label="Main" className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 pb-10 pt-4 sm:px-6">
        <button onClick={() => { onClose(); setSearch(true); }} className="flex w-full items-center gap-3 rounded-xl border border-line bg-page px-4 py-3 text-left text-[13.5px] text-ink-3"><Search size={17} />Search lectures, quotes, verses…</button>
        {menus.map((m) => (
          <section key={m.key} className={`acc-${ACCENT[m.key]} rounded-2xl border border-line bg-white px-2 pb-1 pt-2.5`}>
            <SectionName m={m} onNavigate={onClose} phone />
            <div className="columns-2 gap-1 sm:columns-3">{m.groups.map((g) => <Group key={g.title} g={g} here={here} onNavigate={onClose} phone />)}</div>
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
    <header className="site-header sticky top-0 z-50">
      <div className={`relative isolate border-b border-line/70 transition-shadow ${scrolled ? "shadow-[0_6px_24px_-14px_rgba(60,30,10,0.45)]" : ""}`}>
        {/* a translucent glass bar: the page shows softly through it (the blur sits on its own layer, so menus inside are not affected) */}
        <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[var(--header-bg,#ffffff)]/[0.94] backdrop-blur-xl backdrop-saturate-150" />
        <div className="mx-auto grid h-[52px] max-w-[1320px] grid-cols-[auto_1fr_auto] items-center gap-2 px-4 sm:h-[58px] sm:gap-3 sm:px-6">
          <Logo />
          <nav className="hidden justify-center lg:flex" aria-label="Main" data-site-menu
            onPointerEnter={(e) => { if (e.pointerType === "mouse") stay(); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") { stay(); timer.current = setTimeout(() => setActive(null), 180); } }}
            onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setActive(null); }}>
            <ul className="flex items-center gap-1">
              {menus.map((m) => { const on = active === m.key; return (
                <li key={m.key}>
                  {/* the mouse has already opened it: the first click keeps it open instead of closing it */}
                  <button aria-expanded={on} aria-controls="site-menu" onPointerEnter={(e) => { if (e.pointerType !== "mouse") return; if (!on) hovered.current = true; setActive(m.key); }}
                    onClick={() => { setActive(on && !hovered.current ? null : m.key); hovered.current = false; }}
                    className={`acc-${ACCENT[m.key]} relative flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[12px] font-medium text-ink transition ${on ? "bg-acc-soft" : "hover:bg-acc-tint"}`}>
                    <m.icon size={14} strokeWidth={1.9} className="text-[var(--acc)]" />{m.label}<ChevronDown size={13} className={`-ml-0.5 opacity-50 transition-transform ${on ? "rotate-180" : ""}`} />
                    {holds(m, path, here) && <span aria-hidden className="absolute inset-x-4 -bottom-[5px] h-[2px] rounded-full bg-[var(--acc)]" />}
                  </button>
                </li>); })}
            </ul>
            {active && (
              <div id="site-menu" className="absolute left-1/2 top-full w-[min(1200px,calc(100vw-2rem))] -translate-x-1/2 pt-1">
                <Panel menus={menus} active={active} here={here} onNavigate={() => setActive(null)} />
              </div>)}
          </nav>
          <div className="col-start-3 ml-auto flex items-center gap-1.5">
            <button onClick={() => setSearch(true)} aria-label="Search" title="Search (Ctrl K)"
              className="flex h-8 items-center gap-2 rounded-full border border-line bg-band/60 px-2.5 text-ink-2 transition hover:border-saffron hover:bg-white hover:text-saffron sm:h-9 sm:px-3 xl:w-40">
              <Search size={15} /><span className="hidden flex-1 whitespace-nowrap text-left text-[12px] text-ink-3 xl:inline">Search…</span>
              <kbd className="hidden whitespace-nowrap rounded border border-line bg-surface px-1.5 text-[10px] text-ink-3 xl:inline">Ctrl K</kbd>
            </button>
            <button onClick={() => setMobile(true)} aria-label="Open menu" className="flex h-8 items-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#6b2c03,#592300)] px-3 text-[12.5px] font-semibold text-[#fff1df] shadow-[0_6px_14px_-8px_rgba(89,35,0,.8)] ring-1 ring-[#e8b872]/35 transition hover:brightness-125 sm:h-9 lg:hidden"><Menu size={16} />Menu</button>
          </div>
        </div>
      </div>
      {mobile && <MobileMenu menus={menus} here={here} onClose={() => setMobile(false)} />}
    </header>
  );
}
