"use client";
import { archiveFallback, secondServer } from "@/lib/archive-url";
import { stopWarm, preconnect } from "@/lib/audio-warm";
import { indexAt, type Programme, type Slot } from "@/lib/radio/schedule";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type Prefs = {
  theme: "light" | "sepia" | "dark" | "system";
  lang: string;
  font: "serif" | "sans";
  size: number;
  leading: "compact" | "comfortable" | "spacious";
  diacritics: boolean;
  speed: number;
  reduceMotion: boolean;
  zoom: number;
  autoHide: boolean;
};
const DEFAULT: Prefs = { theme: "light", lang: "en", font: "sans", size: 17, leading: "comfortable", diacritics: true, speed: 1, reduceMotion: false, zoom: 100, autoHide: false };

type Ctx = {
  prefs: Prefs; set: <K extends keyof Prefs>(k: K, v: Prefs[K]) => void; reset: () => void;
  search: boolean; setSearch: (b: boolean) => void;
};
const PrefsContext = createContext<Ctx | null>(null);
export const usePrefs = () => useContext(PrefsContext)!;

function apply(p: Prefs) {
  const r = document.documentElement;
  r.dataset.theme = "light"; // the site has one look; any earlier colour choice is ignored
  r.dataset.font = p.font;
  r.dataset.motion = "full"; // motion always on (an older “reduce motion” choice no longer stops it)
  r.style.setProperty("--reading-size", `${p.size}px`);
  (r.style as any).zoom = p.zoom && p.zoom !== 100 ? String(p.zoom / 100) : "";
  r.style.setProperty("--reading-leading", { compact: "1.55", comfortable: "1.75", spacious: "2" }[p.leading]);
}

export type Track = { slug: string; title: string; subtitle: string; duration: number; url?: string; href?: string; transcript?: boolean };
export type PlayerMode = "dock" | "float" | "full";
type PlayerCtx = {
  track: Track | null; playing: boolean; time: number; buffered: number; play: (t: Track, at?: number) => void; toggle: () => void; seek: (s: number) => void; skip: (d: number) => void; close: () => void;
  volume: number; setVolume: (v: number) => void; muted: boolean; toggleMute: () => void; speed: number; setSpeed: (v: number) => void;
  mode: PlayerMode; setMode: (m: PlayerMode) => void; text: boolean; setText: (b: boolean) => void; sleep: number | null; setSleep: (min: number | null) => void;
  /** the 24-hour radio: on while the player is tuned to it */
  /** a list of songs that follow one another; null when a single recording plays */
  queue: Track[] | null; playList: (list: Track[], i?: number) => void; step: (d: number) => void;
  radio: boolean; slot: Slot | null; next: Slot | null; tuneIn: () => void; programme: Programme | null; loadProgramme: () => Promise<Programme | null>; stationTime: () => number;
};
const PlayerContext = createContext<PlayerCtx | null>(null);
export const usePlayer = () => useContext(PlayerContext)!;

export function Providers({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT);
  const [search, setSearch] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    try { const s = localStorage.getItem("tj-prefs-v3"); if (s) { const o = JSON.parse(s); setPrefs({ ...DEFAULT, speed: Number(o.speed) || 1 }); /* no settings panel any more: only the audio speed is remembered */ } } catch {}
    loaded.current = true;
  }, []);
  useEffect(() => { apply(prefs); }, [prefs]);
  const save = (p: Prefs) => { try { localStorage.setItem("tj-prefs-v3", JSON.stringify(p)); } catch {} return p; };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !location.pathname.startsWith("/admin")) { e.preventDefault(); setSearch(true); }
      if (e.key === "/" && !(e.target as HTMLElement)?.closest("input,textarea,[contenteditable=true]") && !location.pathname.startsWith("/admin")) { e.preventDefault(); setSearch(true); }
      if (e.key === "Escape") setSearch(false);
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  // Scroll reveal, once per element
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("js-reveal");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -2% 0px" });
    const scan = () => document.querySelectorAll(".reveal:not(.in), .stagger:not(.in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan); mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  // Hide the menu while reading down the page, show it again on the way up
  useEffect(() => {
    const h = document.documentElement; if (!prefs.autoHide) { h.classList.remove("nav-auto"); return; }
    let last = window.scrollY, raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const y = window.scrollY; if (Math.abs(y - last) < 6) return; h.classList.toggle("nav-auto", y > 140 && y > last); last = y; }); };
    window.addEventListener("scroll", on, { passive: true }); return () => { window.removeEventListener("scroll", on); h.classList.remove("nav-auto"); };
  }, [prefs.autoHide]);
  // Scroll progress line and a slow parallax variable
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const h = document.documentElement; const y = window.scrollY; const max = h.scrollHeight - window.innerHeight;
      h.style.setProperty("--prog", String(max > 0 ? Math.min(1, y / max) : 0)); h.style.setProperty("--sy", String(y));
    }); };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  const set = useCallback(<K extends keyof Prefs>(k: K, v: Prefs[K]) => setPrefs((p) => save({ ...p, [k]: v })), []); // eslint-disable-line react-hooks/exhaustive-deps

  // Plays the lecture's real audio file when it has one; otherwise a silent preview timer.
  const [track, setTrack] = useState<Track | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0); const [buffered, setBuffered] = useState(0);
  const [volume, setVol] = useState(1); const [muted, setMuted] = useState(false);
  const [mode, setModeS] = useState<PlayerMode>("dock"); const [text, setText] = useState(false); const [sleep, setSleepS] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  /* ---- the 24-hour radio. Everyone hears the same moment of the same recording: the programme says what is on the air now,
     and the player joins it there. At the end of a recording the next one of the programme follows by itself. ---- */
  const [radio, setRadio] = useState(false); const [programme, setProgramme] = useState<Programme | null>(null); const [slot, setSlot] = useState<Slot | null>(null);
  const tuned = useRef(false), prog = useRef<Programme | null>(null), onAir = useRef<Slot | null>(null), ahead = useRef(0), got = useRef(0), lost = useRef(0);
  const stationTime = useCallback(() => Date.now() / 1000 + ahead.current, []);
  const loadProgramme = useCallback(async () => {
    if (prog.current && Date.now() - got.current < 20 * 60_000) return prog.current;
    try { const t0 = Date.now(); const r = await fetch("/api/radio", { cache: "no-store" }); if (!r.ok) throw 0; const p: Programme = await r.json();
      if (!p.slots.length) return prog.current; ahead.current = p.now - (t0 + Date.now()) / 2000; got.current = Date.now(); prog.current = p; setProgramme(p); } catch {}
    return prog.current;
  }, []);
  /** Puts one recording of the programme on. Done at once, without waiting for a redraw, so a phone with its screen off carries on too. */
  const air = useCallback((x: Slot, at: number) => {
    line.current = null; setQueue(null); onAir.current = x; tuned.current = true; setRadio(true); setSlot(x); setBuffered(0); setTime(at); setPlaying(true);
    setTrack({ slug: x.slug, title: x.title, subtitle: x.sub, duration: x.e - x.s + x.from, url: x.url, href: x.href, transcript: x.text });
    const a = getAudio(); a.playbackRate = 1; if (a.src !== new URL(x.url, location.href).href || a.error) { stopWarm(); a.src = x.url; } a.currentTime = at; a.play().catch(() => {});
    const p = prog.current; const n = p?.slots[p.slots.findIndex((y) => y.s === x.s) + 1]; preconnect(n?.url);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tuneIn = useCallback(() => {
    const go = () => { const p = prog.current; if (!p) return false; const t = stationTime(), i = indexAt(p.slots, t); if (i < 0) return false; const x = p.slots[i]; lost.current = 0; air(x, x.from + t - x.s); return true; };
    if (!go()) { got.current = 0; loadProgramme().then(go); } else loadProgramme();
  }, [air, loadProgramme, stationTime]);
  /** What follows when a recording ends (or cannot be played). */
  const follow = useCallback((failed = false) => {
    const p = prog.current, was = onAir.current; if (!p || !was) return; loadProgramme();
    if (failed && ++lost.current > 4) { setPlaying(false); return; } if (!failed) lost.current = 0;
    const t = stationTime(), i = indexAt(p.slots, t), k = p.slots.findIndex((y) => y.s === was.s), x = p.slots[i];
    // still inside the same place of the programme (it ended a little early, or could not be played): go straight on to the next
    if (!x || i <= k) { const n = p.slots[k + 1]; if (n) air(n, n.from); else { got.current = 0; loadProgramme().then(() => tuneIn()); } return; }
    const late = t - x.s; air(x, x.from + (late > 8 ? late : 0));
  }, [air, loadProgramme, stationTime, tuneIn]);
  /* ---- a list of songs, one after another. Started at once at the end of each, so a phone with its screen off carries on too. ---- */
  const [queue, setQueue] = useState<Track[] | null>(null); const line = useRef<{ list: Track[]; i: number } | null>(null);
  const cue = useCallback((list: Track[], i: number) => {
    const t = list[i]; if (!t) return; tuned.current = false; setRadio(false); setSlot(null); line.current = { list, i }; setQueue(list); setTrack(t); setTime(0); setBuffered(0); setPlaying(true);
    const a = getAudio(); if (t.url) { stopWarm(); if (a.src !== new URL(t.url, location.href).href || a.error) a.src = t.url; a.currentTime = 0; a.play().catch(() => {}); } preconnect(list[i + 1]?.url);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const step = useCallback((d: number) => { const l = line.current; if (l) cue(l.list, (l.i + d + l.list.length) % l.list.length); }, [cue]);
  const followRef = useRef(follow); followRef.current = follow; const sleepRef = useRef(sleep); sleepRef.current = sleep;
  function getAudio() {
    let a = audio.current; if (a) return a;
    a = new Audio(); a.preload = "metadata"; audio.current = a;
    a.addEventListener("timeupdate", () => setTime(a!.currentTime));
    a.addEventListener("progress", () => { try { setBuffered(a!.buffered.length ? a!.buffered.end(a!.buffered.length - 1) : 0); } catch {} });
    a.addEventListener("ended", () => { if (tuned.current && sleepRef.current !== -1) followRef.current(); else if (line.current && line.current.i + 1 < line.current.list.length && sleepRef.current !== -1) cue(line.current.list, line.current.i + 1); else { setPlaying(false); if (tuned.current) setSleepS(null); } });
    // a direct Archive.org address that no longer works: ask the fetcher for the current one and carry on; on the radio, if that fails too, the next recording follows
    a.addEventListener("error", () => { const fb = archiveFallback(a!.src); if (!fb) { if (tuned.current && a!.getAttribute("src")) followRef.current(true); return; } const at = tuned.current && onAir.current ? Math.max(0, stationTime() - onAir.current.s + onAir.current.from) : a!.currentTime; a!.src = fb; a!.currentTime = at; a!.play().catch(() => {}); });
    a.addEventListener("loadedmetadata", () => { if (!tuned.current) setTrack((t) => (t && (!t.duration || Math.abs(t.duration - a!.duration) > 5) && a!.duration ? { ...t, duration: a!.duration } : t)); });
    return a;
  }
  useEffect(() => { try { const p = JSON.parse(localStorage.getItem("tj-player") || "{}"); if (typeof p.volume === "number") setVol(p.volume); if (p.mode === "float") setModeS("float"); } catch {} }, []);
  const persist = (x: object) => { try { localStorage.setItem("tj-player", JSON.stringify({ ...JSON.parse(localStorage.getItem("tj-player") || "{}"), ...x })); } catch {} };
  useEffect(() => {
    if (track?.url) return;
    if (!playing) return;
    const t = setInterval(() => setTime((x) => x + prefs.speed), 1000);
    return () => clearInterval(t);
  }, [playing, prefs.speed, track]);
  useEffect(() => {
    const a = audio.current; if (!a || !track?.url) return;
    a.playbackRate = tuned.current ? 1 : prefs.speed;
    // (on the radio only a browser that forbids sound stops it; a recording that cannot be played is followed by the next)
    if (playing) a.play().catch((e) => { if (!tuned.current || e?.name === "NotAllowedError") setPlaying(false); }); else a.pause();
  }, [playing, track, prefs.speed]);
  useEffect(() => { if (audio.current) { audio.current.volume = volume; audio.current.muted = muted; } }, [volume, muted, track?.url]);
  useEffect(() => {
    if (!track?.url) { audio.current?.pause(); return; }
    const a = getAudio();
    if (tuned.current && onAir.current?.url === track.url) { if (!a.src) a.src = track.url; } else if (a.src !== track.url) { stopWarm(); a.src = track.url; a.currentTime = 0; setBuffered(0); }
    // an Archive.org file is on two servers: if sound has not started within 4 s and the second server is known, switch to it straight away
    const el = a; const alt = secondServer(track.url); if (!alt) return;
    let done = false; const ok = () => { done = true; }; el.addEventListener("playing", ok, { once: true });
    const t = setTimeout(() => { if (done || el.paused || el.readyState >= 3) return; const at = el.currentTime; el.src = alt; el.currentTime = at; el.play().catch(() => {}); }, 4000);
    return () => { clearTimeout(t); el.removeEventListener("playing", ok); };
  }, [track?.url]); // eslint-disable-line react-hooks/exhaustive-deps
  // remember where each lecture was left
  useEffect(() => { if (!track || time < 5 || tuned.current) return; if (Math.floor(time) % 5) return; try { const m = JSON.parse(localStorage.getItem("tj-resume") || "{}"); m[track.slug] = Math.floor(time); localStorage.setItem("tj-resume", JSON.stringify(m)); } catch {} }, [time, track]);
  // sleep timer: minutes from now, or -1 for "end of this lecture"
  useEffect(() => { if (!sleep || sleep < 0) return; const t = setTimeout(() => { setPlaying(false); setSleepS(null); }, sleep * 60000); return () => clearTimeout(t); }, [sleep]);
  useEffect(() => { if (sleep === -1 && !tuned.current && !playing && track && time >= track.duration - 1) setSleepS(null); }, [sleep, playing, time, track]);

  const seek = useCallback((s: number) => { if (tuned.current) return; const v = Math.max(0, track?.duration ? Math.min(s, track.duration) : s); setTime(v); if (audio.current && track?.url) audio.current.currentTime = v; }, [track]);
  const player: PlayerCtx = {
    track, playing, time, buffered,
    queue, playList: (list, i = 0) => cue(list, i), step,
    play: (t, at) => { tuned.current = false; line.current = null; setQueue(null); setRadio(false); setSlot(null); let start = at ?? 0; if (at === undefined) { try { start = JSON.parse(localStorage.getItem("tj-resume") || "{}")[t.slug] || 0; if (t.duration && start > t.duration - 10) start = 0; } catch {} } setTrack(t); setTime(start); setPlaying(true); const a = audio.current; if (a && t.url) { if (a.src !== t.url) { a.src = t.url; } a.currentTime = start; } },
    // live radio cannot wait: after a pause it joins again at what is on the air now
    toggle: () => { if (tuned.current && !playing) tuneIn(); else setPlaying((p) => !p); },
    seek, skip: (d) => seek(time + d),
    close: () => { tuned.current = false; line.current = null; setQueue(null); setRadio(false); setSlot(null); setTrack(null); setPlaying(false); audio.current?.pause(); setModeS((m) => (m === "full" ? "dock" : m)); },
    volume, setVolume: (v) => { const x = Math.max(0, Math.min(1, v)); setVol(x); setMuted(x === 0); persist({ volume: x }); }, muted, toggleMute: () => setMuted((m) => !m),
    speed: prefs.speed, setSpeed: (v) => setPrefs((p) => ({ ...p, speed: Math.max(0.5, Math.min(2.5, Math.round(v * 100) / 100)) })),
    mode, setMode: (m) => { setModeS(m); if (m !== "full") persist({ mode: m }); }, text, setText, sleep, setSleep: setSleepS,
    radio, slot, next: slot && programme ? programme.slots[programme.slots.findIndex((y) => y.s === slot.s) + 1] || null : null, tuneIn, programme, loadProgramme, stationTime,
  };
  // operating-system media controls (keyboard media keys, lock screen, headphones)
  useEffect(() => {
    if (!("mediaSession" in navigator) || !track) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: "Śrī Śrīmad Gour Govinda Swāmī Gurudeva", album: track.subtitle || "Taptajīvanam" });
    navigator.mediaSession.setActionHandler("play", () => { if (tuned.current) tuneIn(); else setPlaying(true); }); navigator.mediaSession.setActionHandler("pause", () => setPlaying(false));
    navigator.mediaSession.setActionHandler("seekbackward", radio ? null : () => seek((audio.current?.currentTime || 0) - 10)); navigator.mediaSession.setActionHandler("seekforward", radio ? null : () => seek((audio.current?.currentTime || 0) + 10));
    navigator.mediaSession.setActionHandler("nexttrack", queue ? () => step(1) : null); navigator.mediaSession.setActionHandler("previoustrack", queue ? () => step(-1) : null);
  }, [track, seek, radio, tuneIn, queue, step]);

  return (
    <PrefsContext.Provider value={{ prefs, set, reset: () => setPrefs(save(DEFAULT)), search, setSearch }}>
      <PlayerContext.Provider value={player}>{children}</PlayerContext.Provider>
    </PrefsContext.Provider>
  );
}
