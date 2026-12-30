import { calendarDays, HOME_PLACE } from "@/lib/content/calendar-days";
import { breakFast, kindOf } from "@/lib/content/calendar-words";
export const revalidate = 3600;

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** Lines longer than 75 bytes are folded, without breaking a letter. */
const fold = (l: string) => { const out: string[] = []; let cur = "", n = 0; for (const ch of l) { const b = Buffer.byteLength(ch); if (n + b > 73) { out.push(cur); cur = " "; n = 1; } cur += ch; n += b; } return [...out, cur].join("\r\n"); };
const next = (iso: string) => new Date(Date.parse(iso) + 864e5).toISOString().slice(0, 10).replace(/-/g, "");

/** Gurudeva calendar for the phone's own calendar: every day as an all-day entry. */
export async function GET() {
  const days = (await calendarDays()).filter((e) => e.location === HOME_PLACE);
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Taptajivanam//Gurudeva calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Gurudeva calendar", "X-WR-TIMEZONE:Asia/Kolkata", "REFRESH-INTERVAL;VALUE=DURATION:P1D", "X-PUBLISHED-TTL:P1D"];
  for (const e of days) {
    const k = kindOf(e.kind).label; const name = ["appearance", "disappearance"].includes(e.kind) && !/appearance/i.test(e.title) ? `${e.title}, ${k.toLowerCase()} day` : e.title;
    const note = [e.fasting, e.paran && `Break the fast the next day, ${breakFast(e.paran)} (${HOME_PLACE})`, e.description].filter(Boolean).join("\n");
    const id = Buffer.from(`${e.date}|${e.title}`).toString("base64url");
    out.push("BEGIN:VEVENT", `UID:${id}@taptajivanam`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${e.date.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${next(e.date)}`, `SUMMARY:${esc(name)}`, ...(note ? [`DESCRIPTION:${esc(note)}`] : []), "TRANSP:TRANSPARENT", "END:VEVENT");
  }
  out.push("END:VCALENDAR");
  return new Response(out.map(fold).join("\r\n") + "\r\n", { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="gurudeva-calendar.ics"' } });
}
