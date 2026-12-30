/* The website's own details that the Studio can change: how to reach us, social pages, the temples, the line search engines show.
   Whatever was never changed in the Studio comes from SITE in lib/data. */
import { cache } from "react";
import { sql, hasDb } from "./db";
import { SITE } from "./data";

export type Temple = { name: string; href: string; lines: string[] };
export type SiteDetails = { email: string; phone: string; whatsapp: string; instagram: string; facebook: string; youtube: string; description: string; temples: Temple[] };
const social = (n: string) => SITE.social.find((s) => s.name === n)?.href || "";
export const DEFAULT_DETAILS: SiteDetails = {
  email: SITE.email, phone: SITE.phone, whatsapp: "https://chat.whatsapp.com/I8oPWbXQt9c7mTpken8eF6", instagram: social("Instagram"), facebook: social("Facebook"), youtube: social("YouTube"),
  description: "Lectures, transcriptions, books, quotes, letters and photos of Śrīla Gurudeva, Śrī Śrīmad Gour Govinda Swāmī Gurudeva.", temples: [...SITE.locations, ...SITE.moreTemples],
};
const str = (v: unknown, max = 400) => (typeof v === "string" ? v.trim().slice(0, max) : undefined);
/** Keeps only what is known and safe; an address must be a web address. */
export function cleanDetails(v: any): Partial<SiteDetails> {
  const o: Partial<SiteDetails> = {}; if (!v || typeof v !== "object") return o;
  for (const k of ["email", "phone", "description"] as const) { const s = str(v[k]); if (s) o[k] = s; }
  for (const k of ["whatsapp", "instagram", "facebook", "youtube"] as const) { const s = str(v[k]); if (s === "" || (s && /^https?:\/\//.test(s))) o[k] = s; }
  if (Array.isArray(v.temples)) o.temples = v.temples.slice(0, 40).map((t: any) => ({ name: str(t?.name) || "", href: /^\/|^https?:\/\//.test(t?.href || "") ? String(t.href).slice(0, 300) : "", lines: (Array.isArray(t?.lines) ? t.lines : []).map((x: any) => str(x, 200) || "").filter(Boolean).slice(0, 6) })).filter((t: Temple) => t.name);
  return o;
}
export const getDetails = cache(async (): Promise<SiteDetails> => {
  if (!hasDb()) return DEFAULT_DETAILS;
  try { return { ...DEFAULT_DETAILS, ...cleanDetails((await sql`select value from settings where key = 'site'`)[0]?.value) }; } catch { return DEFAULT_DETAILS; }
});
