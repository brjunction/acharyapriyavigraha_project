/* Many recordings still carry the label of their tape ("EP BNC — Part 1", "SB 4.8.62-64 · 96-01-06 SB4.8.65 ZIM").
   On the air only the readable part is shown. Nothing is changed in the archive itself. */
const CODE = /^(?!OK$)[A-Z]{2,4}\d{0,3}$/;
const DATE = /\b(?:19)?[89]\d-\d{1,2}-\d{1,2}(?:-\d{1,2})?\b/g;

const part = (t: string) => { const m = /\s+—\s+(Part \d+)(?:\s*\((recording \d+)\))?\s*$/.exec(t); return m ? { base: t.slice(0, m.index), part: m[1] } : { base: t.replace(/\s*\(recording \d+\)\s*$/, ""), part: "" }; };
const strip = (t: string) => {
  let w = t.replace(DATE, " ").replace(/\bno-trans\b/gi, " ").replace(/\bw-Comm\b/g, "with commentary").split(/\s+/).filter(Boolean);
  const junk = (x: string) => CODE.test(x) || x === "-" || x === "&";
  while (w.length && junk(w[0])) w = w.slice(1);
  while (w.length && junk(w[w.length - 1])) w = w.slice(0, -1);
  const s = w.join(" ").trim(); return s ? s[0].toUpperCase() + s.slice(1) : "";
};
/** The readable title, or "" when the label is only codes. */
export function airTitle(title: string): { title: string; part: string } {
  const p = part(title.trim());
  const [head, ...rest] = p.base.split(" · ");
  const more = rest.filter((r) => !r.includes("&")).map(strip).filter(Boolean);
  // a label that joins several tapes with "&" and a date: keep what comes before the first joint
  const h = strip(/ & [A-Z]*\s*\d{2}-/.test(head) ? head.split(" & ")[0] : head);
  return { title: [h, ...more].filter(Boolean).join(" · "), part: p.part };
}
export const partNo = (title: string) => { const m = / — Part (\d+)/.exec(title); return m ? Number(m[1]) : 0; };
export const withoutPart = (title: string) => part(title.trim()).base;

/** Recordings that are not his own classes: homages and talks recorded after his departure, and private telephone calls. */
export function notForAir(title: string, date: string | null) {
  if (date && date >= "1996-02-09") return true;
  for (const m of title.matchAll(/\b96-(\d{2})-(\d{2})/g)) if (`96-${m[1]}-${m[2]}` >= "96-02-09") return true;
  // (his own lectures in glorification of others stay on)
  return /homage|gurudeva glorification|glorification of (?:śrīla |srila )?(?:gurudeva|gour govinda)|phone conversation|^PC\b/i.test(title);
}
