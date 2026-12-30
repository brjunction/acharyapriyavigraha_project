import { fold, slugify } from "./text";

/** A chapter of his life. Events fall into the era whose years contain them. */
export type Era = { id: string; title: string; subtitle: string | null; year_from: number; year_to: number; summary: string | null; image: string | null; position: number };
export type LifeEvent = {
  id: string; slug: string; year: number; month: number | null; day: number | null; year_to: number | null; circa: boolean; date_label: string | null;
  title: string; summary: string | null; body: string | null; kind: string; place: string | null; country: string | null; people: string[];
  image: string | null; image_caption: string | null; links: { label: string; url: string }[]; source: string | null; importance: number; status: string; position: number;
};

export const KINDS: [string, string, string][] = [
  ["life", "Life & family", "#853500"], ["prabhupada", "With Śrīla Prabhupāda", "#b0410e"], ["vows", "Initiation & vows", "#8a5a00"],
  ["temple", "Temples & projects", "#5b6b1f"], ["travel", "Travels", "#1f5f7a"], ["preaching", "Preaching", "#6b3fa0"],
  ["festival", "Festivals", "#a3281e"], ["writing", "Books & writings", "#3b4a8a"], ["work", "Study & work", "#5a5a5a"], ["other", "Other", "#71717a"],
];
export const kindOf = (k: string) => KINDS.find((x) => x[0] === k) || KINDS[KINDS.length - 1];
export const IMPORTANCE: [number, string, string][] = [[1, "Milestone", "Shown large, and in Highlights"], [2, "Event", "A normal card"], [3, "Detail", "A single line; hidden in Highlights"]];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthName = (m: number) => MONTHS[m - 1] || "";

/** “2 September 1929”, “c. 1940s”, “1975–1991”, or the editor’s own wording. */
export function when(e: Pick<LifeEvent, "year" | "month" | "day" | "year_to" | "circa" | "date_label">) {
  if (e.date_label) return e.date_label;
  const d = [e.day && e.month ? e.day : null, e.month ? MONTHS[e.month - 1] : null, e.year].filter(Boolean).join(" ");
  return `${e.circa ? "c. " : ""}${d}${e.year_to && e.year_to !== e.year ? `–${e.year_to}` : ""}`;
}
export const eraOf = (eras: Era[], year: number) => eras.find((x) => year >= x.year_from && year <= x.year_to) || null;

export const EVENT_COLS = ["year", "month", "day", "year_to", "circa", "date_label", "title", "summary", "body", "kind", "place", "country", "people", "image", "image_caption", "links", "source", "importance", "status", "position"];
export function cleanEvent(b: any) {
  const o: any = {};
  for (const k of EVENT_COLS) if (k in b) {
    let v = b[k]; if (v === "") v = null;
    if (["year", "month", "day", "year_to", "importance", "position"].includes(k)) v = v === null || v === undefined ? (k === "position" ? 0 : null) : Number(v) || (k === "position" ? 0 : null);
    if (k === "circa") v = Boolean(v) && v !== "false" && v !== "no";
    if (k === "people") v = Array.isArray(v) ? v : String(v || "").split(/[;,]/).map((x) => x.trim()).filter(Boolean);
    if (k === "links") v = JSON.stringify(Array.isArray(v) ? v : []);
    o[k] = v;
  }
  if ("importance" in o && !o.importance) o.importance = 2; if ("position" in o && o.position === null) o.position = 0;
  return o;
}
export const eventSearch = (r: any) => fold([r.title, r.summary, r.body, r.place, r.country, ...(r.people || []), r.year, r.date_label].filter(Boolean).join(" "));

/** The countries he visited, year by year: { "1994": ["USA", "Belgium"] }. */
export type Countries = Record<string, string[]>;
/** Taken from the dates and places of the recordings and books already in this archive; shown until the list is saved in
    the Studio, where missing years and countries can be added. */
export const SEED_COUNTRIES: Countries = {
  1985: ["France", "Switzerland"], 1986: ["France", "USA"], 1989: ["India"], 1990: ["Australia"],
  1991: ["Singapore", "Indonesia", "USA", "United Kingdom", "France", "Belgium"],
  1992: ["United Kingdom", "France", "Germany", "Spain", "USA", "Canada", "Australia", "Indonesia"],
  1993: ["USA"], 1994: ["USA", "Belgium"], 1995: ["USA", "United Kingdom", "Australia"], 1996: ["Mauritius", "South Africa"],
};
export function cleanCountries(v: any): Countries {
  const o: Countries = {};
  for (const [y, xs] of Object.entries(v && typeof v === "object" ? v : {})) {
    if (!/^(19|20)\d\d$/.test(y)) continue;
    const l = (Array.isArray(xs) ? xs : String(xs || "").split(/[;,\n]/)).map((x) => String(x).trim().slice(0, 60)).filter(Boolean);
    const seen = new Set<string>(); const u = l.filter((x) => { const k = fold(x); if (seen.has(k)) return false; seen.add(k); return true; });
    if (u.length) o[y] = u.slice(0, 40);
  }
  return o;
}

/* Shown until the first eras and events are saved in the Studio (and when the database is not reachable).
   Every moment is taken from a source named on it; nothing is written here that the sources do not say. */
const G = "/photos/gallery/large";
export const SEED_ERAS: Era[] = [
  { id: "e1", title: "Early years", subtitle: "Odisha", year_from: 1929, year_to: 1973, summary: "Childhood, study and family life in a home devoted to Śrī Gopāl Jiu for generations.", image: `${G}/29.webp`, position: 1 },
  { id: "e2", title: "With Śrīla Prabhupāda", subtitle: "Vṛndāvana · Bhubaneswar", year_from: 1974, year_to: 1977, summary: "Meeting his beloved spiritual master, and receiving his order.", image: `${G}/40.webp`, position: 2 },
  { id: "e3", title: "Serving the order", subtitle: "Bhubaneswar", year_from: 1978, year_to: 1984, summary: "Building the temple his Guru asked for.", image: `${G}/120.webp`, position: 3 },
  { id: "e4", title: "Preaching around the world", subtitle: "Europe · Australia · Asia · America", year_from: 1985, year_to: 1995, summary: "The years from which most of his recorded lectures come.", image: `${G}/119.webp`, position: 4 },
  { id: "e5", title: "Final pastimes", subtitle: "Śrīdhāma Māyāpur", year_from: 1996, year_to: 1996, summary: "His last journey, a farewell to Gaḍeigiri, and Śrīdhāma Māyāpur.", image: "/photos/gurudeva-marigold.webp", position: 5 },
];
const SKETCH = "Life Sketch, Gopal Jiu Publications (gopaljiu.org)", RECORDINGS = "Dates and places of the recordings in this archive";
const ev = (id: string, year: number, title: string, summary: string, kind: string, importance: number, extra: Partial<LifeEvent> = {}): LifeEvent => ({ id, slug: slugify(`${year} ${title}`), year, month: null, day: null, year_to: null, circa: false, date_label: null, title, summary, body: null, kind, place: null, country: "India", people: [], image: null, image_caption: null, links: [], source: SKETCH, importance, status: "published", position: 0, ...extra });
const link = (label: string, url: string) => ({ label, url }), SP = ["Śrīla Prabhupāda"];
export const SEED_EVENTS: LifeEvent[] = [
  ev("s1", 1929, "Appearance", "Born in Jagannāthapura, a village near Jagannātha Purī in Odisha, and named Braja Bandhu Manik.", "life", 1, { month: 9, day: 2, place: "Jagannāthapura", image: `${G}/219.webp`, image_caption: "The house of his birth", links: [link("The place of his birth today", "/gurudeva/iskcon-jagatsinghpur")] }),
  ev("s2", 1940, "A childhood with Gopāl Jiu", "He grows up with his mother’s family, the Giris of Gaḍeigiri, Gauḍīya Vaiṣṇavas known for their kīrtana. A quiet and serious boy, he spends his free time serving the family Deity, Śrī Gopāl Jiu, and is deeply attached to the Śrīmad-Bhāgavatam.", "life", 2, { slug: "1940-kirtana-gurus", date_label: "1930s and 1940s", place: "Gaḍeigiri", image: `${G}/209.webp`, image_caption: "The Giri family in kīrtana", links: [link("Śrī Gopāl Jiu, his beloved Deity", "/gurudeva/radha-gopal-jiu")] }),
  ev("s3", 1952, "Family life", "His mother arranges his marriage. He lives as a householder for more than twenty years, with Gopāl Jiu at the centre of his life.", "life", 3, { image: `${G}/29.webp`, image_caption: "From his university days" }),
  ev("s4", 1955, "The family in his care", "His father passes away, and the family now depends on him. He earns his B.A. and B.Ed. degrees from Utkal University and serves as a government school teacher.", "work", 2, { image: `${G}/33.webp`, image_caption: "Bunbehari High School, Kujang, where he taught" }),
  ev("s5", 1973, "Prayers to be free for Gopāl", "Through this year his diary, written as prayers to Gopāl, asks again and again to be allowed to leave family life. On 10 October he asks for neither wealth nor respect nor glory, but for love of God, and the power to share it with others.", "writing", 2, { place: "Odisha", image: `${G}/27.webp`, image_caption: "Śrīla Gurudeva’s room", links: [link("His Devotional Diary", "/gurudeva/diaries")] }),
  ev("s6", 1974, "He leaves home", "He goes out with a Bhagavad-gītā, two gāmuchās and a notebook, taking the name Gour Gopāl, to find a spiritual master who can teach him about the Hare Kṛṣṇa mahā-mantra. His search leads him from Kanyākumārī to the Himālayas.", "vows", 1, { month: 4, place: "Odisha", image: `${G}/35.webp`, image_caption: "Kakudia Maṭha, where he stayed on leaving home in April 1974" }),
  ev("s7", 1974, "He meets Śrīla Prabhupāda", "In Vṛndāvana he finds ISKCON’s signboard and its magazine, and meets His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda, who soon initiates him as Gour Govinda Dāsa.", "prabhupada", 1, { slug: "1974-meets-srila-prabhupada", month: 9, place: "Vṛndāvana", people: SP, image: "/photos/prabhupada-garden.webp", image_caption: "Śrīla Prabhupāda, his beloved spiritual master", links: [link("Śrīla Prabhupāda and Śrīla Gurudeva", "/gurudeva/srila-prabhupada")] }),
  ev("s8", 1975, "Sannyāsa", "At the opening of the Śrī Śrī Kṛṣṇa-Balarāma temple he accepts sannyāsa from Śrīla Prabhupāda, and becomes Gour Govinda Swāmī.", "vows", 1, { slug: "1975-initiation-sannyasa", month: 4, day: 20, place: "Vṛndāvana", people: SP, image: `${G}/42.webp`, image_caption: "After taking sannyāsa" }),
  ev("s9", 1975, "Alone on a jungle plot", "On Śrīla Prabhupāda’s order he goes to begin ISKCON’s centre in Bhubaneswar. He arrives with no money, and stays in a mud hut on overgrown land among snakes and ant hills.", "temple", 2, { slug: "1975-building-iskcon-bhubaneswar", position: 1, date_label: "1975 onwards", place: "Bhubaneswar", image: `${G}/44.webp`, image_caption: "The early days of ISKCON Bhubaneswar, with the few devotees who were helping", links: [link("The story of ISKCON Bhubaneswar", "/gurudeva/iskcon-bhubaneswar")] }),
  ev("s10", 1976, "“Krishna is with you”", "He has completed one cottage. Śrīla Prabhupāda writes to him from Māyāpur: “You have my full blessings and you try your best and you will be successful.”", "prabhupada", 2, { month: 2, day: 12, place: "Bhubaneswar", people: SP, source: "Śrīla Prabhupāda’s letter to Gaura Govinda, 12 February 1976", links: [link("Read the whole letter", "/gurudeva/letters/1976-02-12-srila-prabhupada")] }),
  ev("s11", 1977, "“Kṛṣṇa sent him.”", "Speaking in Bombay about the translation of his books into Odia, Śrīla Prabhupāda remembers how he came to him in Vṛndāvana and asked for shelter.", "prabhupada", 2, { month: 1, day: 5, place: "Bombay", people: SP, source: "Śrīla Prabhupāda, room conversation, Bombay, 5 January 1977", links: [link("Read the conversation", "/gurudeva/srila-prabhupada")] }),
  ev("s12", 1977, "Seventeen days with Śrīla Prabhupāda", "Śrīla Prabhupāda comes to Bhubaneswar and stays in a mud hut that Śrīla Gurudeva has arranged for him. On 2 February, the appearance day of Lord Nityānanda, he lays the foundation stone of the temple.", "prabhupada", 1, { month: 2, day: 2, date_label: "January and February 1977", place: "Bhubaneswar", people: SP, source: "Mathura Meets Vrindavan, Gopal Jiu Publications", image: `${G}/40.webp`, image_caption: "Śrīla Prabhupāda in Bhubaneswar, Śrīla Gurudeva behind him" }),
  ev("s13", 1978, "The temple rises", "Year after year he carries the order of his Guru, still living in his mud hut. With the devotees he lays the concrete with his own hands, and holds kīrtana in the unfinished hall.", "temple", 2, { year_to: 1991, place: "Bhubaneswar", source: "Life Sketch, Gopal Jiu Publications (gopaljiu.org), and the photographs in this archive", image: `${G}/125.webp`, image_caption: "Śrīla Gurudeva laying the concrete", links: [link("Photographs of the building years", "/gurudeva/gallery")] }),
  ev("s14", 1984, "An āśrama in the hills", "He founds the Gaura-Nityānanda Paramārthika Sevāśrama at Jantaribol, near Kamakhyanagar.", "temple", 3, { circa: true, place: "Dhenkanal district", source: "Ananda Sambada", links: [link("ISKCON Jantaribol", "/gurudeva/iskcon-jantaribol")] }),
  ev("s15", 1985, "He begins to accept disciples", "Early in the year he begins to accept disciples.", "vows", 2, { month: 1, date_label: "Early 1985", image: `${G}/259b.webp`, image_caption: "Walking with disciples" }),
  ev("s16", 1985, "The first journey abroad", "In the summer he goes overseas to preach, as Śrīla Prabhupāda had instructed. His classes of that August in France and in Zurich are in this archive. For the next eleven years he travels to speak kṛṣṇa-kathā.", "travel", 1, { slug: "1985-preaching-worldwide", month: 8, date_label: "Summer 1985", place: "France and Switzerland", country: null, image: `${G}/139.webp`, image_caption: "On his preaching travels", links: [link("Hear him in Zurich, 21 August 1985", "/teachings/videos/simplicity-determination-and-unalloyedness-august-21-1985-zurich-switzerland-1985")] }),
  ev("s17", 1987, "Governing Body Commission", "He joins ISKCON’s Governing Body Commission.", "preaching", 3, { country: null }),
  ev("s18", 1989, "Rādhāṣṭamī in Gaḍeigiri", "From this year he brings devotees to the village of his childhood to celebrate Śrī Rādhāṣṭamī before Śrī Gopāl Jiu.", "festival", 2, { month: 9, date_label: "From 1989", place: "Gaḍeigiri", source: "Ananda Sambada", image: `${G}/15.webp`, image_caption: "Śrī Śrī Rādhā-Gopāl Jiu" }),
  ev("s19", 1991, "The temple opens", "After about sixteen years of work, on the appearance day of Lord Rāmacandra, he opens the temple of Śrī Śrī Kṛṣṇa-Balarāma. The order of his Guru is fulfilled.", "temple", 1, { month: 3, date_label: "Rāma-navamī 1991", place: "Bhubaneswar", image: `${G}/54.webp`, image_caption: "ISKCON Bhubaneswar", links: [link("The temple and its Deities", "/gurudeva/iskcon-bhubaneswar")] }),
  ev("s20", 1993, "“I have come to preach to the preachers”", "A class in Brooklyn, kept on film.", "preaching", 2, { month: 5, day: 26, place: "New York", country: "USA", source: "Title and date of the recording", links: [link("Watch the class", "/teachings/videos/i-have-come-to-preach-to-the-preachers-may-26-1993-brooklyn-new-york-1993")] }),
  ev("s21", 1993, "Ratha-yātrā", "Garlanded, he arrives beneath the parasol and sweeps before the Lord on the chariot.", "festival", 3, { month: 6, day: 21, country: null, source: "The date printed on the photographs", image: `${G}/51.webp`, image_caption: "Sweeping before the Lord on the chariot", links: [link("Photographs of this day", "/gurudeva/gallery")] }),
  ev("s22", 1994, "A new temple for Gopāl", "He lays the foundation stone of a new temple for Śrī Gopāl Jiu in the village where he served Him as a boy.", "temple", 1, { month: 1, day: 17, place: "Gaḍeigiri", source: "Ananda Sambada", image: `${G}/64.webp`, image_caption: "The new temple of Gopāl", links: [link("ISKCON Gadei Giri", "/gurudeva/iskcon-gadei-giri")] }),
  ev("s23", 1994, "Why he came", "To the devotees in New York he speaks of three purposes: to strengthen those who preach, to show that everything is in Śrīla Prabhupāda’s books, and to show that the highest teachings are to be found in ISKCON.", "preaching", 2, { month: 7, place: "New York", country: "USA", image: `${G}/3.webp`, image_caption: "Speaking hari-kathā" }),
  ev("s24", 1996, "The last journey abroad", "He speaks in Mauritius, and then in Durban and Johannesburg. These classes are among the last recordings of his voice.", "travel", 2, { month: 1, date_label: "January 1996", place: "Mauritius and South Africa", country: null, source: RECORDINGS, image: `${G}/235.webp`, image_caption: "At an airport", links: [link("Hear his last classes", "/teachings/audio?year=1996")] }),
  ev("s25", 1996, "Farewell to Gaḍeigiri", "He returns once more to the village of his childhood, and tells his cousin Ghanaśyāma Giri that he himself will not see the installation of the new Deities. Then he goes to Bhubaneswar for a few days.", "life", 2, { month: 1, position: 1, date_label: "Late January 1996", place: "Gaḍeigiri", image: `${G}/196.webp`, image_caption: "Śrīla Gurudeva, garlanded, at the end of January 1996" }),
  ev("s26", 1996, "Disappearance", "In Śrīdhāma Māyāpur, on the appearance day of Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura, he speaks to devotees of Śrī Caitanya Mahāprabhu’s pastimes in Jagannātha Purī. With a picture of Gopāl Jiu in his hand, he leaves this world. His samādhi is in Bhubaneswar.", "life", 1, { slug: "1996-departure", month: 2, day: 9, place: "Śrīdhāma Māyāpur", image: "/photos/gurudeva-marigold.webp", image_caption: "Śrī Śrīmad Gour Govinda Swāmī Gurudeva", links: [link("His samādhi in Smṛti Bhavan", "/gurudeva/smriti-bhavan#samadhi")] }),
];


/** Columns of the Excel template, in order: [name, hint, width]. */
export const SHEET_COLS: [string, string, number][] = [["Year", "1975 (required)", 9], ["Month", "1–12, or empty", 8], ["Day", "", 6], ["Until year", "For a period: 1991", 10], ["About", "yes if the date is approximate", 8], ["Date as written", "Instead of the date: e.g. 1940s, Kārttika 1979", 20], ["Title", "Short name of the moment (required)", 34], ["Summary", "One or two lines", 48], ["Full account", "Optional longer text", 48], ["Kind", "Choose from the list", 22], ["Importance", "Milestone, Event or Detail", 12], ["Place", "", 18], ["Country", "", 12], ["People", "Separate with ;", 24], ["Picture link", "https://…", 30], ["Picture caption", "", 24], ["Source", "Where this is recorded", 26]];
