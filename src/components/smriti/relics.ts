/** The rendered picture that stands in a niche until the photograph of the article is added in the Studio. */
const KIND: [RegExp, string][] = [
  [/japa|bead bag/, "japa"], [/neck|kan.?t.?hi/, "kanthi"], [/trida|staff/, "tridanda"], [/karat/, "karatalas"], [/cloth|dhoti/, "cloth"], [/cad|shawl/, "cadara"], [/diary|notebook/, "notebooks"], [/^pen$|pen /, "pen"],
  [/bhagavat|book/, "bhagavatam"], [/manuscript|translation/, "manuscripts"], [/spectac|glass/, "spectacles"], [/asana|seat/, "asana"],
];
export const relicOf = (title: string) => { const t = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); return `/smriti/relics/${KIND.find(([r]) => r.test(t))?.[1] || "cloth"}.webp`; };
export const isRelic = (url?: string) => !!url?.startsWith("/smriti/relics/");
