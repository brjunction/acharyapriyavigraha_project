/** Dates of the diary, written one way everywhere. */
export const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export type Dated = { date: string | null; date_note: string | null };
export const pad = (n: number) => String(n).padStart(2, "0");
export const when = (e: Dated) => (e.date ? (([y, m, d]) => `${d} ${MON[m - 1]} ${y}`)(e.date.split("-").map(Number)) : e.date_note || "Undated");
export const weekday = (e: Dated) => (e.date ? WD[new Date(`${e.date}T12:00:00Z`).getUTCDay()] : "");
/** Blank cells before the 1st (the week begins on Sunday), and the number of days. */
export const monthShape = (y: number, m: number) => ({ lead: new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days: new Date(Date.UTC(y, m, 0)).getUTCDate() });
export const plural = (n: number, w = "page") => `${n.toLocaleString("en")} ${w}${n === 1 ? "" : "s"}`;
/** The main picture of the Diary: gallery photograph 218. */
export const GOPAL = "/photos/gallery/large/218.webp";
export const GOPAL_ALT = "Śrī Gopāl Jiu, to whom Śrīla Gurudeva wrote his diary";
export const store = {
  get: <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } },
  set: (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
