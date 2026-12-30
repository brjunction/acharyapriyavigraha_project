/* Words and small sums of Gurudeva calendar, shared by the page, the calendar file and the printed one. */
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const KINDS: Record<string, { label: string; ink: string; soft: string }> = {
  ekadashi: { label: "Ekādaśī", ink: "#2f6b46", soft: "#e9f3ec" },
  festival: { label: "Festival", ink: "#b4540a", soft: "#fdf0e0" },
  appearance: { label: "Appearance", ink: "#a23a5b", soft: "#fbecf0" },
  disappearance: { label: "Disappearance", ink: "#4b5a86", soft: "#eceff8" },
  fast: { label: "Fast", ink: "#a32b22", soft: "#fbeae8" },
  other: { label: "", ink: "#6b6058", soft: "#f3f0ec" },
};
export const kindOf = (k: string) => KINDS[k] || KINDS.other;
export const isHis = (title: string) => /Gurudeva/.test(title);

const TITHIS = ["Pratipadā", "Dvitīyā", "Tṛtīyā", "Caturthī", "Pañcamī", "Ṣaṣṭhī", "Saptamī", "Aṣṭamī", "Navamī", "Daśamī", "Ekādaśī", "Dvādaśī", "Trayodaśī", "Caturdaśī"];
const MASAS = ["Viṣṇu", "Madhusūdana", "Trivikrama", "Vāmana", "Śrīdhara", "Hṛṣīkeśa", "Padmanābha", "Dāmodara", "Keśava", "Nārāyaṇa", "Mādhava", "Govinda"];
const at = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
export const daysBetween = (a: string, b: string) => Math.round((at(b) - at(a)) / 864e5);
export const isoOf = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
export const longDate = (iso: string, year = true) => new Date(at(iso)).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });

/** The moon on a day, when it is known: tithi 0 to 29 and the words for it. */
export function moonOn(iso: string, l: { from: string; tithi: string; masa: string }) {
  const i = daysBetween(l.from, iso); if (i < 0 || i >= l.tithi.length) return null;
  const t = parseInt(l.tithi[i], 36), m = parseInt(l.masa[i], 36);
  const tithi = t === 14 ? "Pūrṇimā, full moon" : t === 29 ? "Amāvasyā, new moon" : `${t < 15 ? "Śukla" : "Kṛṣṇa"} ${TITHIS[t % 15]}`;
  return { t, tithi, masa: `${MASAS[m]} month` };
}
/** “06:24–10:02” as “6:24 to 10:02 am”. */
export function breakFast(p: string | null) {
  const m = /(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/.exec(p || ""); if (!m) return p || "";
  const h = (x: string) => ((+x + 11) % 12) + 1, half = (x: string) => (+x < 12 ? "am" : "pm");
  return `${h(m[1])}:${m[2]}${half(m[1]) !== half(m[3]) ? ` ${half(m[1])}` : ""} to ${h(m[3])}:${m[4]} ${half(m[3])}`;
}
/** One photograph of Śrīla Gurudeva for each month; the frame never cuts his head. */
export const PHOTOS: { id: string; alt: string }[] = [
  { id: "186", alt: "Śrīla Gurudeva smiling, in a shawl and a marigold garland" }, { id: "75", alt: "Śrīla Gurudeva seated on his āsana, with a garland" }, { id: "71", alt: "Śrīla Gurudeva laughing, with garlands" },
  { id: "113", alt: "Śrīla Gurudeva with a white garland" }, { id: "154", alt: "Śrīla Gurudeva seated outdoors" }, { id: "61", alt: "Śrīla Gurudeva teaching, with his finger raised" },
  { id: "41", alt: "Śrīla Gurudeva at Ratha-yātrā" }, { id: "215", alt: "Śrīla Gurudeva speaking from the scripture" }, { id: "191", alt: "Śrīla Gurudeva on his Vyāsa-pūjā day" },
  { id: "126", alt: "Śrīla Gurudeva with a marigold garland" }, { id: "117", alt: "Śrīla Gurudeva offering a garland to Śrīla Prabhupāda’s picture" }, { id: "142", alt: "Śrīla Gurudeva chanting on his beads" },
];
