/* The 24-hour radio: what is on the air at a given moment. Used by the server and the browser. */
export type Slot = {
  /** when it starts and ends, in seconds since 1970 */
  s: number; e: number;
  /** how far into the recording the slot begins (not 0 only where a day was re-shuffled) */
  from: number;
  slug: string; kind: "lecture" | "bhajan"; title: string; sub: string; url: string; href: string;
  /** it has a transcription (or the words of the song) to read */
  text: boolean;
};
export type Programme = { now: number; slots: Slot[] };

export function indexAt(slots: Slot[], t: number) {
  let a = 0, b = slots.length - 1;
  while (a <= b) { const m = (a + b) >> 1; if (t < slots[m].s) b = m - 1; else if (t >= slots[m].e) a = m + 1; else return m; }
  return -1;
}
