"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, LayoutGrid, X, ZoomIn, ZoomOut } from "lucide-react";
import { thumb, type Img } from "@/lib/archive/config";
import { Portal } from "@/components/ui/portal";

const PAGE = "mx-auto max-w-[1400px] px-4 pb-20 sm:px-6";
type About = { title?: string | null; place?: string | null; year?: string | number | null; occasion?: string | null };
const line = (x: Img, about?: About) => [x.caption, x.occasion || about?.occasion, x.place || about?.place, x.date || x.year || about?.year].filter(Boolean).filter((v, k, a) => !a.slice(0, k).some((p) => String(p).includes(String(v)))).join(" · ");

/** Photos as a wall (albums) or as a square grid; click one to view it large. */
export function Gallery({ images, masonry, about }: { images: Img[]; masonry?: boolean; about?: About }) {
  const [at, setAt] = useState<number | null>(null);
  return (
    <>
      {masonry ? <Wall images={images} open={setAt} /> : <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {images.map((x, i) => (
          <button key={x.url + i} onClick={() => setAt(i)} aria-label={x.caption || `Photo ${i + 1}`} className="group block w-full overflow-hidden rounded-lg bg-band">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb(x.url)!} width={x.w} height={x.h} alt="" loading="lazy" className="aspect-square w-full object-cover transition duration-300 group-hover:opacity-90" />
          </button>))}
      </div>}
      {at !== null && <Viewer images={images} at={at} setAt={setAt} about={about} />}
    </>
  );
}

/** Rows of equal height that fill the width, each photo in its own shape. */
function Wall({ images, open, dense }: { images: Img[]; open: (n: number) => void; dense?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-1.5 sm:gap-2 ${dense ? "[--h:104px] sm:[--h:150px] lg:[--h:168px]" : "[--h:108px] sm:[--h:176px] lg:[--h:206px]"}`}>
      {images.map((x, i) => { const r = Math.min(1.9, Math.max(0.62, x.w && x.h ? x.w / x.h : 0.7)); return (
        <button key={x.url + i} onClick={() => open(i)} aria-label={x.caption || `Photo ${i + 1}`} className="group relative h-[var(--h)] min-w-0 overflow-hidden rounded-md bg-band outline-offset-2" style={{ flexGrow: r, flexBasis: `calc(var(--h) * ${r})` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumb(x.url)!} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_22%] transition duration-500 group-hover:scale-[1.03]" />
          {x.caption && <span className="pointer-events-none absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/70 to-transparent px-2.5 pb-2 pt-8 text-left text-[12px] leading-snug text-white opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">{x.caption}</span>}
        </button>); })}
      <span aria-hidden className="grow-[999]" />
    </div>
  );
}

export type Album = { slug: string; title: string; summary?: string | null; year?: string | number | null; place?: string | null; cover?: string | null; images: Img[] };

/** Photos chosen for the album covers, by number; the first is the large one. Without a choice: the album's cover, then its first photos. */
const COVERS: Record<string, string[]> = {
  portraits: ["18", "61", "152", "97"], "hari-katha": ["3", "123", "83", "215"], "with-devotees": ["162", "59", "24"], "serving-prabhupada": ["39", "117", "194"], "gopal-jiu": ["218", "16", "21"],
  "deity-worship": ["255", "66", "201"], "vyasa-puja": ["182", "191", "82"], "ratha-yatra-1993": ["51", "8", "243"], "travels-abroad": ["139", "251", "248"], "building-bhubaneswar": ["120", "125", "254"],
  everyday: ["114", "91", "263"], "early-years": ["25", "29", "42"], gadeigiri: ["64", "219", "17"], "ancient-temples": ["133", "131", "130"],
};
function coversOf(a: Album, n: number) {
  const have = new Set(a.images.map((x) => x.url)); const picked = (COVERS[a.slug] || []).map((k) => `/photos/gallery/large/${k}.webp`).filter((u) => have.has(u));
  return [...new Set([...picked, ...(a.cover ? [a.cover] : []), ...a.images.map((x) => x.url)])].slice(0, n);
}
/** Where Śrīla Gurudeva stands in a wide photo, so that a cover never cuts him. */
const FOCUS: Record<string, string> = { "120": "88% 22%", "254": "80% 30%", "255": "8% 22%", "39": "18% 22%" };
const Pic = ({ src, className = "" }: { src: string; className?: string }) => /* eslint-disable-next-line @next/next/no-img-element */ <img src={thumb(src)!} alt="" loading="lazy" decoding="async" style={{ objectPosition: FOCUS[/(\w+)\.webp$/.exec(src)?.[1] || ""] }} className={`h-full min-h-0 w-full min-w-0 object-cover object-[50%_22%] ${className}`} />;

/** An album on the first page: a few of its photos set together, then its name. The first two albums are wide. */
function AlbumCard({ a, wide }: { a: Album; wide?: boolean }) {
  const p = coversOf(a, wide ? 4 : 3);
  return (
    <Link href={`/gurudeva/gallery/${a.slug}`} className={`group block outline-offset-4 ${wide ? "col-span-2" : ""}`}>
      <span className={`grid gap-[3px] overflow-hidden rounded-xl bg-band transition duration-300 group-hover:shadow-[0_18px_34px_-20px_rgba(70,30,5,.55)] ${wide ? "aspect-[2.2] grid-cols-4 sm:aspect-[2.72]" : p.length > 2 ? "aspect-[4/3] grid-cols-[1.9fr_1fr] grid-rows-2" : "aspect-[4/3]"}`}>
        {p.slice(0, wide || p.length > 2 ? 4 : 1).map((u, i) => <span key={u} className={`min-h-0 min-w-0 overflow-hidden ${!wide && p.length > 2 && i === 0 ? "row-span-2" : ""}`}><Pic src={u} className="transition duration-700 ease-out group-hover:scale-[1.04]" /></span>)}
      </span>
      <span className="mt-2.5 block text-[14px] font-medium leading-snug text-ink transition group-hover:text-saffron sm:text-[15px]">{a.title}</span>
      <span className="mt-0.5 block text-[12.5px] text-ink-3">{a.images.length} photos</span>
    </Link>
  );
}

/** The gallery: the albums, or every photo at once. */
export function GalleryPage({ albums, all: startAll }: { albums: Album[]; all: boolean }) {
  const [all, setAll] = useState(startAll);
  const [at, setAt] = useState<number | null>(null);
  const every = albums.flatMap((a) => a.images);
  const choose = (v: boolean) => { setAll(v); window.history.replaceState(null, "", v ? "?view=all" : window.location.pathname); };
  return (
    <div className={`${PAGE} pt-8 sm:pt-10`}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div><h1 className="text-[24px] leading-tight text-ink sm:text-[26px]">Gallery</h1><p className="mt-1 text-[13.5px] text-ink-2">{every.length} photographs in {albums.length} albums</p></div>
        <div role="group" aria-label="How to see the photos" className="flex rounded-full bg-band p-1 text-[13px]">
          {([[false, "Albums"], [true, "All photos"]] as const).map(([v, l]) => <button key={l} onClick={() => choose(v)} aria-pressed={all === v} className={`h-9 rounded-full px-5 transition ${all === v ? "bg-white font-medium text-ink shadow-sm" : "text-ink-2 hover:text-ink"}`}>{l}</button>)}
        </div>
      </div>
      {all ? <div className="mt-6"><Wall images={every} open={setAt} dense /></div>
        : <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4">{albums.map((a, i) => <AlbumCard key={a.slug} a={a} wide={i < 2} />)}</div>}
      {all && at !== null && <Viewer images={every} at={at} setAt={setAt} />}
    </div>
  );
}

/** One album: its photos, and below them the way to every other album. */
export function AlbumPage({ album, albums, children }: { album: Album; albums: Album[]; children?: React.ReactNode }) {
  const k = albums.findIndex((a) => a.slug === album.slug); const others = [...albums.slice(k + 1), ...albums.slice(0, Math.max(k, 0))];
  return (
    <div className={`${PAGE} pt-6 sm:pt-8`}>
      <Link href="/gurudeva/gallery" className="-ml-1 inline-flex items-center gap-1 py-1 text-[13px] font-medium text-saffron underline-offset-4 hover:underline"><ChevronLeft size={16} />All albums</Link>
      <h1 className="mt-2 text-[24px] leading-tight text-ink sm:text-[26px]">{album.title}</h1>
      <p className="mt-1 text-[13.5px] text-ink-2">{album.images.length} photos</p>
      {album.summary && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-2">{album.summary}</p>}
      <div className="mt-6"><Gallery images={album.images} masonry about={{ title: album.title, year: album.year, place: album.place }} /></div>
      {children}
      {others.length > 0 && <nav aria-label="Other albums" className="mt-14 border-t border-line pt-7">
        <h2 className="text-[17px] font-medium text-ink">Other albums</h2>
        <div className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-x-4 sm:gap-y-5 sm:overflow-visible sm:px-0 lg:grid-cols-7">
          {others.map((a) => <Link key={a.slug} href={`/gurudeva/gallery/${a.slug}`} className="group w-[132px] shrink-0 sm:w-auto">
            <span className="block aspect-[4/3] overflow-hidden rounded-lg bg-band"><Pic src={coversOf(a, 1)[0]} className="transition duration-500 group-hover:scale-[1.04]" /></span>
            <span className="mt-2 block text-[13px] leading-snug text-ink transition group-hover:text-saffron">{a.title}</span></Link>)}
          <Link href="/gurudeva/gallery?view=all" className="group w-[132px] shrink-0 sm:w-auto">
            <span className="flex aspect-[4/3] items-center justify-center rounded-lg bg-band text-saffron transition group-hover:bg-[#f3e6d8]"><LayoutGrid size={22} strokeWidth={1.6} /></span>
            <span className="mt-2 block text-[13px] leading-snug text-ink transition group-hover:text-saffron">All photos</span></Link>
        </div>
      </nav>}
    </div>
  );
}

/** Saves the photo as a JPEG, which every phone and program opens; if that fails, the file as it is. */
async function save(x: Img, name: string) {
  const link = (href: string, ext: string) => { const a = document.createElement("a"); a.href = href; a.download = `${name}.${ext}`; a.click(); };
  try {
    const b = await createImageBitmap(await (await fetch(x.url)).blob());
    const c = document.createElement("canvas"); c.width = b.width; c.height = b.height; c.getContext("2d")!.drawImage(b, 0, 0);
    const out = await new Promise<Blob>((ok, no) => c.toBlob((v) => (v ? ok(v) : no()), "image/jpeg", 0.94));
    const u = URL.createObjectURL(out); link(u, "jpg"); setTimeout(() => URL.revokeObjectURL(u), 10000);
  } catch { link(x.url, x.url.split(".").pop()!.length < 5 ? x.url.split(".").pop()! : "jpg"); }
}

/** One photo, large, on a dark ground: its details below, arrows, keyboard, swipe and download. */
export function Viewer({ images, at, setAt, about, name: fileName = "srila-gurudeva" }: { images: Img[]; at: number; setAt: (n: number | null) => void; about?: About; name?: string }) {
  const n = images.length; const m = images[at]; const x0 = useRef<number | null>(null); const close = useRef<HTMLButtonElement>(null);
  const [zoom, setZoom] = useState(false); const [spot, setSpot] = useState("50% 30%");
  const go = useCallback((d: number) => { setZoom(false); setAt((at + d + n) % n); }, [at, n, setAt]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") setAt(null); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [go, setAt]);
  useEffect(() => { const o = document.body.style.overflow; const f = document.activeElement as HTMLElement | null; document.body.style.overflow = "hidden"; const t = setTimeout(() => close.current?.focus({ preventScroll: true }), 30); return () => { clearTimeout(t); document.body.style.overflow = o; f?.focus?.({ preventScroll: true }); }; }, []);
  useEffect(() => { [1, -1].forEach((d) => { const i = new Image(); i.src = images[(at + d + n) % n].url; }); }, [at, images, n]);
  const words = line(m, about); const name = `${fileName}-${/large\/([\w-]+)\./.exec(m.url)?.[1] || at + 1}`;
  const btn = "flex size-11 shrink-0 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white";
  return (
    <Portal><div role="dialog" aria-modal="true" aria-label={about?.title || "Photograph"} className="pv fixed inset-0 z-[140] flex flex-col bg-[#0e0b09] text-white">
      <div className="flex h-14 shrink-0 items-center gap-1 px-3 sm:px-5">
        <p className="min-w-0 flex-1 truncate pl-1 text-[13px] text-white/65"><span className="tabular-nums">{at + 1} / {n}</span>{about?.title && <span className="ml-3">{about.title}</span>}</p>
        <button className={`${btn} max-sm:hidden`} onClick={() => setZoom(!zoom)} aria-label={zoom ? "Fit to screen" : "Enlarge"} title={zoom ? "Fit to screen" : "Enlarge"}>{zoom ? <ZoomOut size={19} /> : <ZoomIn size={19} />}</button>
        <button className={btn} onClick={() => save(m, name)} aria-label="Download this photo" title="Download"><Download size={19} /></button>
        <button ref={close} className={btn} onClick={() => setAt(null)} aria-label="Close" title="Close"><X size={22} /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 sm:px-20" onClick={(e) => { if (e.target === e.currentTarget) setAt(null); }}
        onTouchStart={(e) => { x0.current = e.touches.length === 1 ? e.touches[0].clientX : null; }} onTouchEnd={(e) => { if (x0.current === null || n < 2) return; const d = e.changedTouches[0].clientX - x0.current; x0.current = null; if (Math.abs(d) > 45) go(d < 0 ? 1 : -1); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={m.url} src={m.url} alt={m.caption || "Śrīla Gurudeva"} onClick={() => setZoom(!zoom)} onMouseMove={(e) => { if (!zoom) return; const b = e.currentTarget.parentElement!.getBoundingClientRect(); setSpot(`${((e.clientX - b.left) / b.width) * 100}% ${((e.clientY - b.top) / b.height) * 100}%`); }}
          className="pv-photo max-h-full max-w-full object-contain transition-transform duration-300" style={{ transform: zoom ? "scale(2.2)" : undefined, transformOrigin: spot, cursor: zoom ? "zoom-out" : "zoom-in" }} />
        {n > 1 && <><button onClick={() => go(-1)} aria-label="Previous photo" className={`${btn} absolute left-4 bg-white/10 max-sm:hidden`}><ChevronLeft size={24} /></button><button onClick={() => go(1)} aria-label="Next photo" className={`${btn} absolute right-4 bg-white/10 max-sm:hidden`}><ChevronRight size={24} /></button></>}
      </div>
      <div className="flex min-h-16 shrink-0 items-center gap-2 px-3 py-3 sm:px-20">
        {n > 1 && <button onClick={() => go(-1)} aria-label="Previous photo" className={`${btn} sm:hidden`}><ChevronLeft size={24} /></button>}
        <p aria-live="polite" className="min-w-0 flex-1 text-center text-[14px] leading-snug text-white/90">{words}</p>
        {n > 1 && <button onClick={() => go(1)} aria-label="Next photo" className={`${btn} sm:hidden`}><ChevronRight size={24} /></button>}
      </div>
    </div></Portal>
  );
}
