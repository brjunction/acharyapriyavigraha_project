/* The Thank List (Yati Śekhara Dāsa, Bhubaneswar, Padminī Ekādaśī, 29 July 2023).
   `names` are shown as soon as they are filled in; until then a service or a place stands by itself. */
export type Service = { title: string; text?: string; names?: string[] };
export type Place = { name: string; at: [number, number]; label?: "t" | "b" | "l" | "r"; land?: string; names?: string[] };

export const FIRST: Service[] = [
  { title: "Gratitude to Śrīpād Caitanya Chandra Dāsa Mahārāja" },
  { title: "Core contributors" },
  { title: "Audio remastering" },
  { title: "Web designers and web hosts" },
];
/** `at` is the place on public/timeline/map.json (860 by 400), from the projection in the life timeline’s make-map.mjs. */
export const REGIONS: { name: string; places: Place[]; within?: { name: string; places: Place[] } }[] = [
  { name: "Asia", within: { name: "India", places: [
    { name: "Bangalore", at: [613.7, 202.5] }, { name: "Delhi", at: [607, 152.2] }, { name: "Goa", at: [603.3, 194.7] }, { name: "Gujarat", at: [597.1, 170.2] },
    { name: "Maharashtra", at: [602.1, 183.8] }, { name: "Odisha", at: [633.9, 178.9], label: "b" }, { name: "Uttar Pradesh", at: [617.8, 158] }, { name: "West Bengal", at: [639.7, 170.6] }] },
    places: [{ name: "Bangladesh", at: [644.8, 167.7], label: "r", land: "Bangladesh" }, { name: "Bali, Indonesia", at: [718.2, 271], label: "b", land: "Indonesia" }, { name: "Malaysia", at: [681.7, 234.1], label: "l", land: "Malaysia" }] },
  { name: "Europe", places: [{ name: "England", at: [402.3, 77.9], label: "l", land: "United Kingdom" }, { name: "Lithuania", at: [462.7, 68.1], label: "t", land: "Lithuania" }, { name: "The Netherlands", at: [416.7, 76.9], label: "b", land: "Netherlands" }, { name: "Russia", at: [493.2, 66.6], label: "r", land: "Russia" }] },
  { name: "North America", places: [{ name: "California", at: [92.5, 128.4], label: "l", land: "USA" }, { name: "Canada", at: [204.3, 103.8], label: "t", land: "Canada" }, { name: "Florida", at: [184.1, 153.2], label: "b", land: "USA" }] },
];
