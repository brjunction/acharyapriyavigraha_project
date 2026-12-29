/* Ready-made entries: real, sourced material that the website shows from the first day, until somebody edits it in the
   Studio. Saving, hiding or deleting one there puts the Studio's version in charge from then on (see starters in server.ts).
   Nothing here may be invented: every entry says where it comes from. */
import { LETTER } from "@/lib/prabhupada";
import type { Item } from "./config";

export const STARTER = "starter~";
const p = (text: string) => ({ type: "paragraph", props: {}, content: [{ type: "text", text, styles: {} }], children: [] });
const h = (text: string) => ({ type: "heading", props: { level: 2 }, content: [{ type: "text", text, styles: {} }], children: [] });
const link = (before: string, label: string, href: string) => ({ type: "paragraph", props: {}, content: [{ type: "text", text: before, styles: {} }, { type: "link", href, content: [{ type: "text", text: label, styles: {} }] }], children: [] });
const item = (collection: string, position: number, o: Partial<Item> & { slug: string; title: string }): Item => ({
  id: STARTER + o.slug, collection, section: null, subtitle: null, person: null, person_role: null, recipient: null, date: null, year: null, date_label: null, place: null, region: null, country: null, cover: null,
  images: [], summary: null, body: [], chapters: [], links: [], media: null, tags: [], related: [], status_label: null, featured: false, position, status: "published", ...o,
});
const CHANNEL = "Gour Govinda Swami – Taptajivanam";
const memory = (n: number, id: string, slug: string, person: string, role: string, place: string, summary: string | null, section = "disciples") => item("memories", n, {
  slug, title: `${person} remembers Śrīla Gurudeva`, section, person, person_role: role, place, summary, media: `https://www.youtube.com/watch?v=${id}`,
  body: [link(summary ? "Words and film from " : "Film from ", `the YouTube channel ${CHANNEL}`, `https://www.youtube.com/watch?v=${id}`)],
});
const disciple = (n: number, slug: string, title: string, section: string, country: string, summary: string, label: string, url: string) => item("disciples", n, { slug, title, section, country, summary, links: [{ label, url }] });
const centre = (n: number, slug: string, title: string, o: Partial<Item> = {}) => item("centres", n, { slug, title, section: "places", ...o });

export const SMRTI = "smriti-bhavan";
export const STARTERS: Record<string, Item[]> = {
  letters: [item("letters", 0, {
    slug: "1976-02-12-srila-prabhupada", title: "“Krishna is with you”", section: "from-prabhupada", person: "Śrīla Prabhupāda", recipient: "Śrīla Gurudeva", date: "1976-02-12", year: 1976, place: "Māyāpur",
    summary: "It is very good that you have completed one cottage.",
    body: [LETTER.salutation, ...LETTER.paras.map((x) => x.replace(/[«»]/g, "")), ...LETTER.closing.slice(0, 2), `Letter ${LETTER.ref}`].map(p),
  })],
  memories: [
    memory(0, "eK2NA_A6rV8", "prema-manjari-devi-dasi", "Her Grace Prema Manjari Devi Dasi", "Disciple of Śrīla Gurudeva", "Bali, Indonesia", "But I had a faith because he is sadhu, he is antaryami, he knows everything, I mean Gurudeva. So I had a faith in my heart. Gurudeva will come to Bali."),
    memory(1, "DIz-1kCq3Vg", "brajendranandana-dasa", "His Grace Brajendranandana Dasa", "Disciple of Śrīla Gurudeva", "Bali, Indonesia", "I remember four things about Gurudeva. He explained about the importance of humility, he explained about the importance of sadhu-sanga, he explained about the importance of hearing Srimad-Bhagavatam . . . and he explained every prayer, or every verse . . . from the Bhagavatam"),
    memory(2, "Blc2vNfKd9Y", "sundarananda-dasa", "His Grace Sundarananda Dasa", "Disciple of Śrīla Gurudeva", "Bali, Indonesia", "When Gurudeva came to Bali, he was very happy. because we don't know how to serve Guru like that. We were just very simple. Maybe Gurudeva was touched by the simplicity of us..."),
    memory(3, "MDyW3K9Bfe4", "chaitanya-chandra-maharaja", "Sripad Chaitanya Chandra Maharaja", "Disciple of Śrīla Gurudeva", "Odisha, India", "We also heard from Gurudeva that whenever we are not able to tolerate, that time we should enquire, that whether our chanting is going on nicely or not."),
    memory(4, "QwPSUtcJN-I", "bhurijana-prabhu", "His Grace Bhurijana Prabhu", "Disciple of Śrīla Prabhupāda", "", null, "prabhupada-disciples"),
  ],
  disciples: [
    disciple(0, "sripad-chaitanya-chandra-maharaja", "Sripad Chaitanya Chandra Maharaja", "india", "India", "Shares his memories of Śrīla Gurudeva on film.", "Watch his memories", "/gurudeva/memories/chaitanya-chandra-maharaja"),
    disciple(1, "badrika-prabhu", "His Grace Badrika Prabhu", "india", "India", "Served Śrīla Gurudeva for six years in his translation work.", "Watch him speak about Śrīla Gurudeva", "https://www.youtube.com/watch?v=1Rc-_A1ZfyY"),
    disciple(2, "prema-manjari-devi-dasi", "Her Grace Prema Manjari Devi Dasi", "abroad", "Indonesia", "Shares her memories of Śrīla Gurudeva on film.", "Watch her memories", "/gurudeva/memories/prema-manjari-devi-dasi"),
    disciple(3, "brajendranandana-dasa", "His Grace Brajendranandana Dasa", "abroad", "Indonesia", "Shares his memories of Śrīla Gurudeva on film.", "Watch his memories", "/gurudeva/memories/brajendranandana-dasa"),
    disciple(4, "sundarananda-dasa", "His Grace Sundarananda Dasa", "abroad", "Indonesia", "Shares his memories of Śrīla Gurudeva on film.", "Watch his memories", "/gurudeva/memories/sundarananda-dasa"),
  ],
  centres: [
    centre(0, "iskcon-bhubaneswar", "ISKCON Bhubaneswar", {
      subtitle: "Śrī Śrī Kṛṣṇa-Balarāma Mandira", region: "IRC Village, Nayapalli, Bhubaneswar, Odisha 751015", cover: "/api/media/3986246b-029d-4002-a367-1224903c79f3",
      summary: "The last temple project founded by Śrīla Prabhupāda, given into the hands of Śrīla Gurudeva, who began it alone on a jungle plot and served there for the rest of his life.",
      body: [
        h("The order of his spiritual master"),
        p("On Śrīla Prabhupāda’s order, Śrīla Gurudeva went to open a centre in Bhubaneswar, the capital of Odisha. He arrived with no money and no resources, and stayed alone on the newly donated property, which at that time was nothing more than a jungle full of snakes, scorpions and ant hills."),
        h("Seventeen days with Śrīla Prabhupāda"),
        p("In late January 1977 Śrīla Prabhupāda came to Bhubaneswar and stayed for seventeen days in a small hut that Śrīla Gurudeva had arranged for him on the property. On the appearance day of Lord Nityānanda he laid the foundation stone of the temple. It was his last founded project. He predicted that the temple on this isolated land would one day be one of the best ISKCON centres in the world, and would stand in the heart of the city."),
        h("The temple opens"),
        p("In 1991, after sixteen years of endeavour, Śrīla Gurudeva opened the temple of Śrī Śrī Kṛṣṇa-Balarāma on the appearance day of Lord Rāmacandra. On its three altars stand Śrī Śrī Gaura-Nitāi, Śrī Śrī Kṛṣṇa-Balarāma, and Śrī Jagannātha, Baladeva and Subhadrā Devī."),
        h("His samādhi"),
        p("After he left this world in Māyāpur on 9 February 1996, Śrīla Gurudeva was brought back to Bhubaneswar and placed in samādhi in the small mud hut that had been his bhajana-kuṭīra for many years."),
        link("Sources: the biography in ", "Mathura Meets Vrindavan (Gopal Jiu Publications)", "/books/mathura-meets-vrndavana"),
        link("Deities and address: ", "ISKCON Centres directory", "https://centres.iskcon.org/centre/iskcon-bhubaneswar-krishna-balaram-temple/"),
      ],
      links: [{ label: "Temple website", url: "https://www.iskconbhubaneswar.com" }, { label: "Smṛti Bhavan", url: "/gurudeva/smriti-bhavan" }],
    }),
    centre(1, "iskcon-gadei-giri", "ISKCON Gadei Giri", { subtitle: "Śrī Śrī Rādhā-Gopāljiu Mandira", region: "Gadeigiri, Odisha", links: [{ label: "Śrī Gopāl Jiu, his beloved Deity", url: "/gurudeva/radha-gopal-jiu" }] }),
    centre(2, "iskcon-pattamundai", "ISKCON Pattamundai", { subtitle: "Śrī Śrī Rādhā-Gopāljiu Gośālā", region: "Sana Mulabasanta, Pattamundai, Kendrapada, Odisha 754215" }),
    centre(3, "iskcon-vrajapali", "ISKCON Vrajapali"),
    centre(4, "iskcon-jantaribol", "ISKCON Jantaribol"),
    centre(5, "iskcon-jagannath-singpur", "ISKCON Jagannath Singpur"),
    centre(6, "atala-goshala", "Atala Goshala"),
    centre(7, SMRTI, "Smṛti Bhavan", { section: SMRTI, subtitle: "ISKCON Bhubaneswar", region: "ISKCON Bhubaneswar, Odisha", summary: "The house of remembrance of Śrīla Gurudeva at ISKCON Bhubaneswar.", links: [{ label: "ISKCON Bhubaneswar", url: "/gurudeva/his-places/iskcon-bhubaneswar" }] }),
  ],
};
