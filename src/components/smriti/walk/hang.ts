/** Which picture hangs where in the 3D house. The places come from the model of the house (house.json, metres, x east, y north). */
import HOUSE from "./house.json";
import type { Hung, Slot, Thing } from "../model";

type S3 = Slot & { g?: string; free?: number };
export const PLACE = HOUSE as unknown as { photo: S3[]; film: S3[]; card: S3[]; case: S3[]; open: [number, number, number, number][]; shut: [number, number, number, number][]; trees: [number, number][]; lights: [number, number, number][] };

const fit = (s: Slot, ratio: number) => (ratio > s.w / s.h ? { w: s.w, h: s.w / ratio } : { w: s.h * ratio, h: s.h });
/** A thing of the 3D house names its group of places in `at`; the group is filled in order. */
export function hangHouse(things: Thing[]): Hung[] {
  const all: S3[] = [...PLACE.photo, ...PLACE.film, ...PLACE.card, ...PLACE.case]; const used: Record<string, number> = {}; const groups: Record<string, S3[]> = {};
  for (const s of all) { const k = `${s.room}/${s.g || (s.free ? "desk" : "case")}`; (groups[k] ||= []).push(s); }
  return things.flatMap((thing) => { const k = `${thing.room}/${thing.at}`, slot = groups[k]?.[used[k] || 0]; used[k] = (used[k] || 0) + 1; return slot ? [{ slot, thing, ...(thing.ratio && thing.kind !== "film" && thing.kind !== "model" ? fit(slot, thing.ratio) : { w: slot.w, h: slot.h }) }] : []; });
}
