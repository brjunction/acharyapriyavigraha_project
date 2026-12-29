/** What Smṛti Bhavan holds, and where it hangs. One list of things serves all three views: the walk (3D), the plan
    with its walls (2D) and the page of everything (Simple). Measures are metres; slots.json comes from the model of the house. */
import SLOTS from "./slots.json";
import type { Track } from "@/components/providers";

export type RoomId = "portraits" | "places" | "belongings" | "writing" | "listening" | "remembrance" | "samadhi";
export type View = "3d" | "2d" | "simple";
export type Room = { id: RoomId; title: string; line: string; all: { label: string; href: string }[] };
export type Kind = "photo" | "belonging" | "diary" | "letter" | "book" | "memory" | "names" | "link" | "plaque" | "speaker" | "talks" | "shelf" | "altar" | "film" | "model";
export type Row = { title: string; sub?: string; href: string; track?: Track };
export type Thing = {
  id: string; room: RoomId; kind: Kind; title: string; sub?: string; text?: string; href: string; cta: string;
  /** the picture on the wall, the full picture, and its shape (width / height) */
  img?: string; full?: string; ratio?: number; example?: boolean; rows?: Row[]; names?: string[]; paras?: string[];
  /** in the 3D house: its group of places there, and the film it shows (YouTube) */
  at?: string; film?: string;
};
export type Entry = { t: string; s?: string; h: string; img?: string; track?: Track };
export type Group = { id: string; room: RoomId; title: string; href: string; hrefLabel: string; layout: "photos" | "covers" | "rows" | "names" | "cards"; items: Entry[]; total: number; note?: string };
export type Bhavan = { rooms: Room[]; things: Thing[]; /** what the 3D house holds */ house: Thing[]; groups: Group[] };

export type Side = "n" | "s" | "e" | "w";
export type Slot = { room: string; wall: Side; x: number; y: number; z: number; w: number; h: number; d?: number; kind?: string };
export type Hung = { slot: Slot; thing: Thing; /** size of the picture itself, whole, never cropped */ w: number; h: number };

/** The walls as they are drawn in the 2D view: centre of the foot, length, height. Seen from inside, left to right. */
export type Wall = { id: string; side: Side; x: number; y: number; len: number; h: number; doors: { at: number; w: number; h: number; /** null: the front door */ to: RoomId | null }[] };
const wall = (id: string, side: Side, x: number, y: number, len: number, h: number, doors: Wall["doors"] = []): Wall => ({ id, side, x, y, len, h, doors });
export const WALLS: Record<RoomId, Wall[]> = {
  portraits: [wall("hall-w", "w", -9, -14.5, 10, 5.38), wall("hall-n", "n", 0, -9.5, 18, 5.38, [{ at: 4.2, w: 1.9, h: 3.1, to: "places" }, { at: 9, w: 2.9, h: 3.95, to: "places" }, { at: 13.8, w: 1.9, h: 3.1, to: "places" }]), wall("hall-e", "e", 9, -14.5, 10, 5.38), wall("hall-s", "s", 0, -19.5, 18, 5.38, [{ at: 9, w: 2.4, h: 3.5, to: null }])],
  places: [wall("places-w", "w", -9, 0, 18, 4.38, [{ at: 4.2, w: 1.9, h: 3.1, to: "belongings" }, { at: 13.8, w: 1.9, h: 3.1, to: "writing" }]), wall("places-n", "n", 0, 9, 18, 4.38, [{ at: 9, w: 2.6, h: 3.75, to: "samadhi" }]), wall("places-e", "e", 9, 0, 18, 4.38, [{ at: 4.2, w: 1.9, h: 3.1, to: "listening" }, { at: 13.8, w: 1.9, h: 3.1, to: "remembrance" }])],
  belongings: [wall("belongings-s", "s", -14.5, -9, 10, 4.88), wall("belongings-w", "w", -19.5, -4.625, 8.75, 4.88), wall("belongings-n", "n", -14.5, -0.25, 10, 4.88)],
  writing: [wall("writing-s", "s", -14.5, 0.25, 10, 4.88), wall("writing-w", "w", -19.5, 4.625, 8.75, 4.88), wall("writing-n", "n", -14.5, 9, 10, 4.88)],
  listening: [wall("listening-n", "n", 14.5, 9, 10, 4.88), wall("listening-e", "e", 19.5, 4.625, 8.75, 4.88), wall("listening-s", "s", 14.5, 0.25, 10, 4.88)],
  remembrance: [wall("remembrance-n", "n", 14.5, -0.25, 10, 4.88), wall("remembrance-e", "e", 19.5, -4.625, 8.75, 4.88), wall("remembrance-s", "s", 14.5, -9, 10, 4.88)],
  samadhi: [wall("samadhi-w", "w", -6, 14.75, 10.5, 5.38), wall("samadhi-n", "n", 0, 20, 12, 5.88), wall("samadhi-e", "e", 6, 14.75, 10.5, 5.38)],
};
/** How far along its wall a point is, from the left as one faces it. */
export const along = (w: Wall, x: number, y: number) => (w.side === "n" ? x - w.x : w.side === "s" ? w.x - x : w.side === "w" ? y - w.y : w.y - y) + w.len / 2;
/** The direction out of a wall, into the room. */
export const NORMAL: Record<Side, [number, number]> = { n: [0, -1], s: [0, 1], w: [1, 0], e: [-1, 0] };

const S = SLOTS as unknown as { frames: Slot[]; niches: Slot[]; cards: Slot[]; plaques: Slot[] };
/** A picture keeps its own shape inside the place given to it. */
const fit = (s: Slot, ratio: number, pad = 1) => { const W = s.w * pad, H = s.h * pad; return ratio > W / H ? { w: W, h: W / ratio } : { w: H * ratio, h: H }; };

/** Gives every thing its place. Upright pictures go to upright places; what finds no place is still in Simple. */
export function hang(things: Thing[]): Hung[] {
  const out: Hung[] = []; const of = (r: RoomId, k: Kind) => things.filter((t) => t.room === r && t.kind === k);
  for (const room of ["portraits", "writing"] as RoomId[]) {
    const slots = S.frames.filter((s) => s.room === room); const pics = of(room, "photo").filter((t) => !t.id.startsWith("desk-"));
    const tall = pics.filter((t) => (t.ratio || 1) < 1), wide = pics.filter((t) => (t.ratio || 1) >= 1);
    for (const slot of slots) { const up = slot.h > slot.w; const thing = (up ? tall.shift() || wide.shift() : wide.shift() || tall.shift()); if (thing) out.push({ slot, thing, ...fit(slot, thing.ratio || 1) }); }
  }
  const row = (slots: Slot[], ts: Thing[]) => slots.forEach((slot, i) => { const thing = ts[i]; if (thing) out.push({ slot, thing, ...(thing.ratio ? fit(slot, thing.ratio) : { w: slot.w, h: slot.h }) }); });
  row(S.niches, of("belongings", "belonging")); row(S.plaques, of("places", "plaque"));
  const cards = (room: RoomId, kind: string, as: Kind = kind as Kind) => row(S.cards.filter((c) => c.room === room && c.kind === kind), of(room, as));
  cards("writing", "diary"); cards("writing", "letter"); cards("writing", "book"); row(S.cards.filter((c) => c.room === "writing" && c.kind === "photo"), things.filter((t) => t.id.startsWith("desk-")));
  cards("listening", "speaker"); cards("listening", "talks"); cards("listening", "shelf");
  cards("remembrance", "memory"); cards("remembrance", "names"); cards("remembrance", "link"); cards("samadhi", "altar"); cards("samadhi", "link");
  return out;
}
/** Where a point of the house falls on the picture of the plan, in per cent. The picture looks down at 58 degrees. */
export const PLAN = { w: 1650, h: 1500, span: 47, cy: -2.4 };
export const onPlan = (x: number, y: number, z = 0): [number, number] => [50 + (x / PLAN.span) * 100, 50 - (((y - PLAN.cy) * 0.84805 + z * 0.52992) / (PLAN.span * (PLAN.h / PLAN.w))) * 100];
/** Each room on the plan: the rectangle of its floor, x0 y0 x1 y1. */
export const FLOOR: Record<RoomId, [number, number, number, number]> = {
  portraits: [-9, -19.5, 9, -9.5], places: [-9, -9, 9, 9], belongings: [-19.5, -9, -9.5, -0.25], writing: [-19.5, 0.25, -9.5, 9], listening: [9.5, 0.25, 19.5, 9], remembrance: [9.5, -9, 19.5, -0.25], samadhi: [-6, 9.5, 6, 20],
};
export const VIEWS: { id: View; name: string; line: string }[] = [
  { id: "3d", name: "3D", line: "Walk through the house" },
  { id: "2d", name: "2D", line: "Go from room to room on the plan" },
  { id: "simple", name: "Simple", line: "Everything on one page" },
];
