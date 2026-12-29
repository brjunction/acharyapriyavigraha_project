/* Ready-made entries: real, sourced material that the website shows from the first day, until somebody edits it in the
   Studio. Saving, hiding or deleting one there puts the Studio's version in charge from then on (see starters in server.ts).
   Nothing here may be invented: every entry says where it comes from. */
import { LETTER } from "@/lib/prabhupada";
import { AS, DEPARTED, DISCIPLES } from "@/lib/content/ananda-sambada";
import { slugify } from "@/lib/content/text";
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

const AS_LINK = (path: string) => link("Source: ", "Ananda Sambada, gourgovindaswami.org", `${AS}/${path}`);
/** Smṛti Bhavan: example entries. Each says plainly that its picture and story are still to come. */
const EXAMPLE = "Example entry";
const thing = (n: number, section: string, title: string, subtitle: string) => item("belongings", n, { slug: slugify(title), title, section, subtitle, status_label: EXAMPLE, summary: "The photograph of this article and its story, told by those who served him, will be added here." });
const film = (n: number, id: string, slug: string, title: string, person: string, role: string, section: string) => item("glorifications", n, { slug, title, person, person_role: role, section, media: `https://www.youtube.com/watch?v=${id}` });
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
    ...DISCIPLES.map((d, i) => item("disciples", 10 + i, { slug: slugify(d.name), title: d.name, section: !d.country || d.country === "India" ? "india" : "abroad", country: d.country || null, summary: d.summary || null, links: [{ label: "Ananda Sambada", url: `${AS}/some-disciples` }] })),
    ...DEPARTED.map((d, i) => item("disciples", 200 + i, { slug: slugify(d.name), title: d.name, section: "departed", summary: d.summary || null, links: [{ label: "Ananda Sambada", url: `${AS}/departed-god-brothers-and-sisters` }] })),
  ],
  glorifications: [
    film(0, "mBWhuGAHSwo", "bhakti-charu-swami", "Remembering Śrīla Gurudeva", "HH Bhakti Charu Swami", "Disciple of Śrīla Prabhupāda", "vaishnavas"),
    film(1, "o2hDebde65I", "romapada-swami", "Glorification of Śrīla Gurudeva", "HH Romapada Swami", "Disciple of Śrīla Prabhupāda", "vaishnavas"),
    film(2, "MjFQr70pJBE", "pancharatna-prabhu", "Glorification of Śrīla Gurudeva", "HG Pancharatna Prabhu", "Disciple of Śrīla Prabhupāda", "vaishnavas"),
    film(3, "0ot_l5cigDM", "murali-krsna-swami", "Glorification of Śrīla Gurudeva", "HH Murali Krsna Swami", "Disciple of Śrīla Gurudeva", "disciples"),
    film(4, "BH1yfvaIXLk", "haladhara-swami", "Glorification of Śrīla Gurudeva", "HH Haladhara Swami", "Disciple of Śrīla Gurudeva", "disciples"),
  ],
  belongings: [
    thing(0, "worship", "Japa beads and bead bag", "For chanting the holy name"),
    thing(1, "worship", "Tridaṇḍa", "The staff of a sannyāsī"),
    thing(2, "worship", "Neck beads", "Tulasī kaṇṭhī"),
    thing(3, "worship", "Karatālas", "For kīrtana"),
    thing(4, "clothing", "Saffron cloth", "The dress of a sannyāsī"),
    thing(5, "clothing", "Cādara", "Shawl for the winter"),
    thing(6, "writing", "Diary notebooks", "His devotional diary to Śrī Gopāl Jiu"),
    thing(7, "writing", "Pen", "For his diary, letters and translations"),
    thing(8, "writing", "Śrīmad-Bhāgavatam", "The book he spoke from"),
    thing(9, "writing", "Translation manuscripts", "Śrīla Prabhupāda’s books in Odia"),
    thing(10, "daily", "Spectacles", "Seen in most of his photographs"),
    thing(11, "daily", "Āsana", "His seat for class and writing"),
  ],
  centres: [
    centre(0, "iskcon-bhubaneswar", "ISKCON Bhubaneswar", {
      subtitle: "Śrī Śrī Kṛṣṇa-Balarāma Mandira", region: "N.H. No. 5, IRC Village, Nayapalli, Bhubaneswar, Odisha 751015", cover: "/api/media/3986246b-029d-4002-a367-1224903c79f3",
      summary: "The last temple project founded by Śrīla Prabhupāda, given into the hands of Śrīla Gurudeva, who began it alone on a jungle plot and served there for the rest of his life.",
      body: [
        h("The order of his spiritual master"),
        p("On Śrīla Prabhupāda’s order, Śrīla Gurudeva went to open a centre in Bhubaneswar, the capital of Odisha. He arrived with no money and no resources, and stayed alone on the newly donated property, which at that time was nothing more than a jungle full of snakes, scorpions and ant hills."),
        h("Seventeen days with Śrīla Prabhupāda"),
        p("In January 1977 Śrīla Prabhupāda came to Bhubaneswar and stayed for seventeen days in a small mud hut that Śrīla Gurudeva had arranged for him on the property. On 2 February, the appearance day of Lord Nityānanda, he laid the foundation stone of the temple. It was his last founded project. He predicted that the temple on this isolated land would one day be one of the best ISKCON centres in the world, and would stand in the heart of the city."),
        h("The temple opens"),
        p("In 1991, after sixteen years of endeavour, Śrīla Gurudeva opened the temple. On its three altars stand Śrī Śrī Gaura-Nitāi, Śrī Śrī Kṛṣṇa-Balarāma, and Śrī Jagannātha, Baladeva and Subhadrā Devī. Many of his recorded lectures were given here."),
        h("His place of bhajana, and his samādhi"),
        p("Śrīla Gurudeva lived in his mud hut until 1996. After he left this world in Māyāpur on 9 February 1996 he was brought back to Bhubaneswar and placed in samādhi. The old building later gave way to the widening of the road, and his samādhi is now in the Smṛti Mandir, to the left of the main temple."),
        h("The temple today"),
        p("At Ratha-yātrā the Deities travel to the Guṇḍicā temple a few kilometres away. The temple also cares for the Atala farm, with its goshala, flowers and Tulasī."),
        link("Sources: the biography in ", "Mathura Meets Vrindavan (Gopal Jiu Publications)", "/books/mathura-meets-vrndavana"),
        AS_LINK("the-temples/krishna-balaram-temple-at-bhubaneswar"),
        link("Deities and address: ", "ISKCON Centres directory", "https://centres.iskcon.org/centre/iskcon-bhubaneswar-krishna-balaram-temple/"),
      ],
      links: [{ label: "Temple website", url: "https://www.iskconbhubaneswar.com" }, { label: "Lectures given in Bhubaneswar", url: "/teachings/audio" }, { label: "Śrīla Prabhupāda and Śrīla Gurudeva", url: "/gurudeva/srila-prabhupada" }],
    }),
    centre(1, "iskcon-gadei-giri", "ISKCON Gadei Giri", {
      subtitle: "Śrī Śrī Rādhā-Gopāl Jiu Mandira", region: "Gadei Giri, via Balikuda, Jagatsinghpur district, Odisha",
      summary: "The village of his mother’s family, where he grew up in the service of Śrī Gopāl Jiu, and where he later began a new temple for Him.",
      body: [
        p("Śrīla Gurudeva spent his childhood in Gadei Giri with the Giri family, who had served Śrī Gopāl Jiu for generations and were known for their kīrtana. Gopāl Jiu remained his beloved Deity all his life; it is to Him that the devotional diary is written."),
        p("From 1989 he brought devotees here to celebrate Śrī Rādhāṣṭamī. On 17 January 1994 he laid the foundation stone of a new temple for Gopāl."),
        AS_LINK("the-temples/radha-gopaljiu-gadei-giri"),
      ],
      links: [{ label: "Śrī Gopāl Jiu, his beloved Deity", url: "/gurudeva/radha-gopal-jiu" }, { label: "Devotional Diary", url: "/gurudeva/diaries" }],
    }),
    centre(2, "iskcon-pattamundai", "ISKCON Pattamundai", {
      subtitle: "Śrī Śrī Rādhā-Mādhava · Śrī Śrī Gaura-Nitāi", region: "Pattamundai, Kendrapada district, Odisha 754215",
      summary: "A small centre begun around 2010, which has grown under the care of HH Haladhara Swami Maharaja.",
      body: [
        p("The centre was begun around 2010 by Jagatatma Prabhu, and was then developed by HH Haladhara Swami Maharaja. Since the end of 2018 Śrī Śrī Rādhā-Mādhava, the ancestral Deities of Śrīla Bhaktivinoda Ṭhākura, have been worshipped here, and since 2019 Śrī Śrī Gaura-Nitāi."),
        AS_LINK("the-temples/pattamundai"),
      ],
    }),
    centre(3, "iskcon-vrajapali", "ISKCON Vrajapali"),
    centre(4, "iskcon-jantaribol", "ISKCON Jantaribol", {
      subtitle: "Gaura-Nityānanda Paramārthika Sevāśrama", region: "Near Kamakhyanagar, Dhenkanal district, Odisha",
      summary: "An āśrama Śrīla Gurudeva founded in the hills of Dhenkanal in about 1984.",
      body: [
        p("Śrīla Gurudeva founded this āśrama in about 1984. The Deities were installed on Rāma-navamī in 1999, after his departure."),
        AS_LINK("the-temples/jantaribol-temple"),
      ],
    }),
    centre(5, "iskcon-jagatsinghpur", "ISKCON Jagatsinghpur", {
      subtitle: "Śrīpāṭa of Jagannāthapura, the birthplace of Śrīla Gurudeva", region: "Jagannathpur, Jagatsinghpur district, Odisha",
      summary: "The village where Śrīla Gurudeva was born on 2 September 1929, and the memorial temple built in his remembrance.",
      body: [
        p("In 1999 a trust was formed to care for his birthplace. In the cyclone at the end of that year the old house was destroyed, and a memorial temple was designed for the place by the architect G. S. Senan."),
        AS_LINK("the-temples/sripat-at-jagannathpura"),
      ],
    }),
    centre(6, "atala-goshala", "Atala Goshala", {
      subtitle: "The farm of ISKCON Bhubaneswar", region: "Atala, near Bhubaneswar, Odisha",
      summary: "Nine acres that give the temple its cows, flowers and Tulasī.",
      body: [
        p("The Atala farm belongs to the service of the Bhubaneswar temple. On its nine acres there is a goshala, and flowers and Tulasī are grown for the Deities. A new building for the goshala has been planned."),
        AS_LINK("the-temples/krishna-balaram-temple-at-bhubaneswar"),
      ],
      links: [{ label: "ISKCON Bhubaneswar", url: "/gurudeva/iskcon-bhubaneswar" }],
    }),
  ],
};
