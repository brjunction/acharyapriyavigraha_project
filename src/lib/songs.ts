/* The songs he sang: recordings of one song stand together, and the poet is named where it is certain. */
import type { Lecture } from "@/lib/data";
export type Song = { key: string; title: string; poet: string; language: string; purport: boolean; takes: { l: Lecture; label: string }[]; seconds: number };

/** The poets of songs found in every Gauḍīya song book. A name saved with a recording in the Studio wins over this list; a song that is not certain stays without a name. */
const BVT = "Bhaktivinoda Ṭhākura", NDT = "Narottama Dāsa Ṭhākura";
const POETS: [string, string][] = [
  ["amara bolite prabhu", BVT], ["atma-nivedana tuya pade", BVT], ["gopinatha, mama nivedana", BVT], ["hari he! prapance", BVT], ["jaya radha-madhava", BVT], ["jiva jago", BVT], ["kabe mui vaisnava cinibo", BVT],
  ["gauranga bolite habe", NDT], ["gaurangera duti pada", NDT], ["gora pahu", NDT], ["hari hari! biphale", NDT],
  ["dasavatara-stotra", "Jayadeva Gosvāmī"], ["yadi gaura na ha'ta", "Vāsudeva Ghoṣa"],
];
export const plain = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
const poetOf = (l: Lecture & { author?: string }) => l.author || POETS.find(([k]) => plain(l.title).startsWith(k))?.[1] || "";
const MARK = /\s*\((version|part)\s*(\d+)\)/i;

export function songsOf(items: Lecture[]): Song[] {
  const m = new Map<string, Song>();
  for (const l of items) {
    const x = MARK.exec(l.title); const title = ((l as Lecture & { song?: string }).song || l.title).replace(MARK, "").replace(/\s*\+\s*Purport$/i, "").replace(/\s*\(with purport\)/i, "").trim(); const purport = /purport/i.test(l.title); const key = plain(title);
    const s = m.get(key) || { key, title, poet: poetOf(l), language: l.languages[0] || "", purport: false, takes: [], seconds: 0 };
    s.purport ||= purport; s.seconds += l.duration; s.takes.push({ l, label: [x ? `${x[1][0].toUpperCase()}${x[1].slice(1).toLowerCase()} ${x[2]}` : "", purport ? "with purport" : ""].filter(Boolean).join(", ") || "Recording" }); m.set(key, s);
  }
  return [...m.values()].map((s) => ({ ...s, takes: s.takes.sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true })) })).sort((a, b) => a.key.replace(/^\W+/, "").localeCompare(b.key.replace(/^\W+/, "")));
}
