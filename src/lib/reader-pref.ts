/** One reader for each kind of screen: books scroll on a computer or tablet, and open in Pāṭha on a phone. */
export const PHONE = 768;
export const onPhone = () => typeof window !== "undefined" && (window.innerWidth < PHONE || (window.innerHeight < 500 && matchMedia("(pointer: coarse)").matches));

/** The place last read in a book, kept on this device. */
export type Last = { href: string; title: string; book: string; slug: string; cover: string | null; at: number; node?: string; pct?: number; index: number; total: number };
export const lastOf = (slug: string): Last | null => { try { return JSON.parse(localStorage.getItem(`tj_last_${slug}`) || "null"); } catch { return null; } };
export const pctOf = (l: { pct?: number; index: number; total: number }) => Math.max(1, Math.min(100, l.pct ?? Math.round(((l.index + 1) / Math.max(1, l.total)) * 100)));
export const keepLast = (l: Last) => { try { localStorage.setItem(`tj_last_${l.slug}`, JSON.stringify(l)); const all = JSON.parse(localStorage.getItem("tj_last_books") || "[]").filter((x: Last) => x.slug !== l.slug); localStorage.setItem("tj_last_books", JSON.stringify([l, ...all].slice(0, 12))); } catch {} };
