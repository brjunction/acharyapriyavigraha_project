/* Ready-made entries: real, sourced material that the website shows from the first day, until somebody edits it in the
   Studio. Saving, hiding or deleting one there puts the Studio's version in charge from then on (see starters in server.ts).
   Nothing here may be invented: every entry says where it comes from. */
import { LETTER } from "@/lib/prabhupada";
import { AS } from "@/lib/content/ananda-sambada";
import { DEPARTED, DISCIPLES, type Life } from "@/lib/content/ananda-disciples";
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
const disciple = (n: number, slug: string, title: string, section: string, country: string, summary: string, label: string, url: string, initiated = "", text = "") => item("disciples", n, { slug, title, section, country, summary, date_label: initiated || null, body: text ? [p(text), AS_LINK("some-disciples")] : [], links: [{ label, url }] });
const centre = (n: number, slug: string, title: string, o: Partial<Item> = {}) => item("centres", n, { slug, title, section: "places", ...o });

/** A disciple from Ananda Sambada: the life told in our own words, then where it comes from. */
const life = (n: number, d: Life, section: string) => item("disciples", n, {
  slug: slugify(d.name), title: d.name, section, country: d.country || null, summary: d.line || null, date_label: d.initiated || null, status_label: d.left || null,
  body: d.life.length ? [...d.life.map(p), AS_LINK(d.more || (section === "departed" ? "departed-god-brothers-and-sisters" : "some-disciples"))] : [],
  links: d.related ? [{ label: "Watch his memories of Śrīla Gurudeva", url: d.related }] : d.life.length ? [] : [{ label: "Ananda Sambada", url: `${AS}/${section === "departed" ? "departed-god-brothers-and-sisters" : "some-disciples"}` }],
});
/** Photographs of the archive's own gallery (/gurudeva/gallery) that show this place: [number, width, height, caption]. */
type Shot = [string, number, number, string];
const G = (n: string) => `/photos/gallery/large/${n}.webp`;
const shots = (place: string, xs: Shot[]) => xs.map(([n, w, h, caption]) => ({ url: G(n), w, h, caption, place }));

const AS_LINK = (path: string) => link("Source: ", "Ananda Sambada, gourgovindaswami.org", `${AS}/${path}`);
/** Smṛti Bhavan: example entries. Each says plainly that its picture and story are still to come. */
const EXAMPLE = "Example entry";
const thing = (n: number, section: string, title: string, subtitle: string) => item("belongings", n, { slug: slugify(title), title, section, subtitle, status_label: EXAMPLE, summary: "The photograph of this article and its story, told by those who served him, will be added here." });
const film = (n: number, id: string, slug: string, title: string, person: string, role: string, section: string) => item("glorifications", n, { slug, title, person, person_role: role, section, media: `https://www.youtube.com/watch?v=${id}` });

/** Vyāsa-pūjā: offerings published on gourgovindaswami.com, given here by name, year and link only. The texts belong to
    their writers and are read there, until a writer allows the full text to stand in the archive. */
const GGS = "https://gourgovindaswami.com", READ = "Read at gourgovindaswami.com";
const offer = (n: number, year: number, person: string, path: string, o: Partial<Item> = {}) => item("vyasapuja", n, { slug: `${year}-${slugify(person)}`, title: `Offering by ${person}`, section: "offerings", person, year, links: [{ label: READ, url: `${GGS}/${path}/` }], ...o });
const OFFERINGS: [number, string, string, Partial<Item>?][] = [
  [2014, "Nimai Pandit Das", "offering-by-nimai-pandit-dasa"], [2014, "Swami BV Suddhadvaiti", "offering-by-bv-suddhadvaiti-swami"], [2014, "Janeswar Das", "vyasa-puja-offering-by-janeswar-das"], [2014, "Tarunkrsna Das", "reminiscence-by-tarunkrsna-das", { title: "A reminiscence by Tarunkrsna Das" }],
  [2012, "Swami BV Bhagavat", "by-bhagavat-maharaja"], [2012, "Swami BV Suddhadvaiti", "by-bv-suddhadvaiti-swami"], [2012, "Nimai Pandit Das", "by-nimai-pandit-das-2"], [2012, "Raghava Pandit Das", "by-raghava-pandit-das"], [2012, "Mañjumedha Devi Dasi", "by-manju-medha-devi-dasi"], [2012, "Jayadeva Das", "by-jayadeva-dasa"], [2012, "Jagadish Pandit Das", "jagadish-pandit-das"], [2012, "Sachinandan Das", "by-sachinandan-dasa"],
  [2012, "Janeswar Das", "by-janeswar-dasa"], [2012, "Rasamanjari Devi Dasi", "by-rasamanjari-devi-dasi"], [2012, "Mahashakti Dasi", "by-mahashakti-dasi"], [2012, "Bhakta Svarupa Das", "by-bhakta-svarupa-dasa"], [2012, "Ram Prasad Das", "by-ram-prasad-das"], [2012, "Tarunkrsna Das", "by-tarun-krsna-das"], [2012, "Sadhika Devi Dasi", "by-sadhika-devi-dasi"], [2012, "Gaura Bhakta Dasi", "by-gaura-bhakta-dasi"], [2012, "Soolaba Das", "by-soolaba-dasa"],
  [2012, "Geeta Govinda Dasi and Rajeshwari Dasi", "by-geeta-govinda-rajeshwari-dasis"], [2012, "Ramachandra Das", "submitted-by-ramachandra-das-on-behalf-of-pl-singapore", { title: "Offering sent by Ramachandra Das", place: "Singapore" }], [2012, "The followers of Murali Krsna Swami", "from-the-followers-of-murali-krsna-swami-in-moscow", { place: "Moscow" }], [2012, "Amma", "by-amma"], [2012, "Gouripriya and Mother Anuradha", "by-baby-gouripriya-mother-anuradha"], [2012, "Balaji Santosh", "by-balaji-santosh"],
];
/** Written for his disappearance day in 2013 and 2014 (the site calls them “Offerings 2013” and “Offerings 2014”). Only those that say so themselves carry the day. */
const DAY = ["Disappearance day"];
const HOMAGES: [number, string, string, Partial<Item>?][] = [
  [2014, "Swami BV Suddhadvaiti", "from-bv-suddhadvaiti-swami"], [2014, "Nimai Pandit Das", "from-nimai-pandit-dasa"], [2014, "Janeswar Das", "from-janeswar-dasa", { tags: DAY }], [2014, "Mañjumedha Devi Dasi", "from-manjumedha-devi-dasi"], [2014, "Yamuna Vihari Devi Dasi", "from-yamuna-vihari-devi-dasi"], [2014, "Jagat Pati Das", "from-jagat-pati-das", { tags: DAY }],
  [2014, "Snigdha Dasi", "from-snigdha-dasi"], [2014, "Paramananda Puri Das", "from-paramananda-puri-dasa"], [2014, "Vraja Vilasa Das", "vraja-vilasa-dasa", { tags: DAY }], [2014, "Yamuna Jivana Das", "from-yamuna-jivana-das", { tags: ["Spanish"] }], [2014, "Rasa", "from-rasa"],
  [2013, "Swami BV Suddhadvaiti", "by-swami-bv-suddhadvaiti", { tags: DAY }], [2013, "Rasamanjari Devi Dasi", "by-rasamanjari-devi-dasi-2", { tags: DAY }], [2013, "Tarunkrsna Das", "the-mood-of-a-sadhu", { title: "The Mood of a Sādhu", tags: DAY, section: "articles" }],
];
/** Articles, talks and booklets of others about him: name, year and link only. */
const reading = (n: number, collection: string, section: string, year: number, title: string, person: string | null, summary: string, label: string, url: string, o: Partial<Item> = {}) => item(collection, n, { slug: `${year}-${slugify(title)}`, title, section, year, person, summary, links: [{ label, url }], ...o });
const ISSUU = "https://issuu.com/tvpbooks/docs", TVP = "Tattva Vicara Publications";
export const STARTERS: Record<string, Item[]> = {
  vyasapuja: [
    ...OFFERINGS.map(([y, who, path, o], n) => offer(n + 10, y, who, path, o)),
    item("vyasapuja", 0, { slug: "1995-poem-g-s-senan", title: "Poem for Śrīla Gurudeva", section: "poems", person: "G. S. Senan", year: 1995, date: "1995-08-28", place: "Bhubaneswar", links: [{ label: READ, url: `${GGS}/poem-for-srila-gurudeva/` }] }),
    item("vyasapuja", 1, { slug: "2013-vyasa-puja-raghava", title: "The 29th Vyāsa-pūjā festival, and the meaning of Vyāsa-pūjā", section: "reports", person: "Raghava Pandit Das", year: 2013, links: [{ label: READ, url: `${GGS}/the-meaning-of-vyasa-puja/` }] }),
    reading(3, "vyasapuja", "books", 2018, "108 Transcendental Splendours of Śrīla Gour Govinda Swami", TVP, "A booklet for his 89th appearance day, from interviews with his family, disciples, godbrothers and other sādhus.", "Read the booklet", `${ISSUU}/srila_gour_govinda_swami_108_transc`),
    item("vyasapuja", 2, { slug: "the-meaning-of-vyasa-puja", title: "The Meaning of Vyāsa-pūjā", section: "his-words", person: "Śrīla Gurudeva", year: 1995, date: "1995-03-10", place: "Bhubaneswar", summary: null, links: [{ label: "Read the booklet of Tattva Vicara Publications", url: "https://issuu.com/tvpbooks/docs/the_meaning_of_vyasa-puja_booklet_web" }] }),
  ],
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
    disciple(1, "badrika-prabhu", "His Grace Badrika Prabhu", "india", "India", "Served Śrīla Gurudeva for six years in his translation work.", "Watch him speak about Śrīla Gurudeva", "https://www.youtube.com/watch?v=1Rc-_A1ZfyY"),
    disciple(2, "prema-manjari-devi-dasi", "Her Grace Prema Manjari Devi Dasi", "abroad", "Indonesia", "Arranges seminars; serves at Gadei Giri.", "Watch her memories", "/gurudeva/memories/prema-manjari-devi-dasi", "October 1991, Bali", "She was initiated when Śrīla Gurudeva came to Bali in October 1991. She arranges seminars and cares for devotees, and now also serves at Gadei Giri. She has shared her memories of him on film."),
    disciple(3, "brajendranandana-dasa", "His Grace Brajendranandana Dasa", "abroad", "Indonesia", "Shares his memories of Śrīla Gurudeva on film.", "Watch his memories", "/gurudeva/memories/brajendranandana-dasa"),
    disciple(4, "sundarananda-dasa", "His Grace Sundarananda Dasa", "abroad", "Indonesia", "Translated for Śrīla Gurudeva’s preaching in Bali.", "Watch his memories", "/gurudeva/memories/sundarananda-dasa", "October 1991, Bali", "He was initiated when Śrīla Gurudeva came to Bali in October 1991. He has served as a translator and organizer, and continues to preach. He has shared his memories of him on film."),
    ...DISCIPLES.map((d, i) => life(10 + i, d, !d.country || d.country === "India" ? "india" : "abroad")),
    ...DEPARTED.map((d, i) => life(200 + i, d, "departed")),
  ],
  glorifications: [
    ...HOMAGES.map(([year, person, path, o], n) => item("glorifications", n + 40, { slug: `${year}-${slugify(person)}`, title: `Offering by ${person}`, person, year, links: [{ label: READ, url: `${GGS}/${path}/` }], ...o })),
    reading(20, "glorifications", "books", 2025, "Golden Jubilee: Tridaṇḍa Sannyāsa", TVP, "For the fiftieth anniversary of his sannyāsa, with ISKCON Bhubaneswar.", "Read the booklet", `${ISSUU}/golden_jubilee_-_tridanda_sannyasa`, { tags: ["Sannyāsa anniversary"] }),
    reading(21, "glorifications", "books", 2021, "He Who Brought the Treasure of Divine Love", TVP, "An issue of the magazine for twenty-five years of separation from him.", "Read the magazine", `${ISSUU}/tvp_mag_issue_2_web`, { tags: DAY }),
    reading(22, "glorifications", "articles", 2020, "The Glories of Śrīla Gour Govinda Swami", "Nimai Pandit Das", "A series of talks on his life and character, begun after the Vyāsa-pūjā of 2020.", READ, `${GGS}/series-the-glories-of-srila-gour-govinda-swami/`),
    reading(23, "glorifications", "articles", 2016, "The twentieth anniversary of his departure", "Nimai Pandit Das", "His life in brief, from Jagannāthpur to Māyāpur.", "Read at Dandavats", "https://www.dandavats.com/?p=24772", { tags: DAY }),
    reading(24, "glorifications", "articles", 2016, "Class on his twentieth disappearance day", "HH Bhakti Charu Swami", "Given at Māyāpur on 29 February 2016, written down.", "Read at Dandavats", "https://www.dandavats.com/?p=25134", { tags: DAY, date: "2016-02-29", place: "Māyāpur" }),
    reading(25, "glorifications", "articles", 2011, "Class on his disappearance day", "HH Radhanath Swami", "His life beside the story of Dhruva Mahārāja, written down.", "Read at Dandavats", "https://www.dandavats.com/?p=9325", { tags: DAY, date: "2011-02-23", place: "Māyāpur" }),
    reading(26, "glorifications", "articles", 2008, "A talk on his disappearance day", "HH Giriraj Swami", "On his meeting with Śrīla Prabhupāda, his vow of translation and the temple at Bhubaneswar.", "Read at girirajswami.com", "https://girirajswami.com/blog/srila-bhaktisiddhanta-sarasvati-thakuras-appearance-day", { tags: DAY, date: "2008-02-26", place: "Carpinteria, California" }),
    item("glorifications", 27, { slug: "what-sadhus-said-of-him", title: "What sādhus said of him", section: "articles", summary: "Akiñcana Kṛṣṇadāsa Bābājī Mahārāja, an ācārya of Śrī Raṅgam and others.", links: [{ label: READ, url: `${GGS}/about/glorification-of-srila-gour-govinda-swami/` }] }),
    item("glorifications", 10, {
      slug: "sri-gour-govinda-svamyastakam", title: "Śrī Gour Govinda Svāmyaṣṭakam", person: "Kalakantha Das", person_role: "Disciple of Śrīla Gurudeva", section: "poems",
      body: [
        p("Eight verses in praise of Śrīla Gurudeva, with a ninth on the fruit of reciting them. Kalakantha Das, a Sanskrit scholar and one of the first disciples, composed them as his Vyāsa-pūjā offering. Here is what each verse says, in our own words."),
        h("The eight verses"),
        p("1. His complexion is golden and his bearing grave. His head is shaven, he wears saffron cloth, tilaka shines on his forehead, and a fragrant garland rests on his chest."),
        p("2. Wealth, family, youth and comfort, idle talk, sleep and rich food: all these he has left behind, and lives in the scriptures and the names of Hari."),
        p("3. Three have shown him their mercy, and his name tells of them: Gour, for Śrī Gaurāṅga; Govinda, for the Lord he serves; Swāmī, for the order his Guru, Śrīla Prabhupāda, gave him."),
        p("4. He knows the scriptures to their depth, and even the gods come near to hear him. Standing in the true line of teachers, he serves Hari and lifts up the fallen."),
        p("5. Śrīla Prabhupāda sent him to Bhubaneswar to spread the holy name. The poet, calling himself the lowest of all, asks to be a grain of dust at his feet."),
        p("6. Without rest he gives away the nectar of the holy names, the one medicine for the disease of material life. The sorrow of others is sorrow in his own heart."),
        p("7. He is a paramahaṁsa. He accepted sannyāsa, and accepts disciples, only to deliver the fallen, on the order of his Guru. He is to be worshipped always."),
        p("8. To see him makes the heart pure, and the places where he goes become holy. He is among the greatest of Vaiṣṇavas, and the gods themselves sing of him."),
        h("The fruit"),
        p("Whoever recites this aṣṭakam three times a day soon receives bhakti."),
        link("The verses themselves: ", "Ananda Sambada, gourgovindaswami.org", `${AS}/prayers/sri-gour-govinda-swamyastakam`),
      ],
      links: [{ label: "About Kalakantha Das", url: "/gurudeva/disciples/kalakantha-das" }, { label: "His biography of Śrīla Gurudeva", url: "/books/srila-gour-govinda-swami-carita" }],
    }),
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
      images: shots("Bhubaneswar", [
        ["48", 428, 281, "Śrīla Prabhupāda giving a lecture at ISKCON Bhubaneswar, Śrīla Gurudeva assisting"],
        ["44", 720, 544, "The early days of ISKCON Bhubaneswar, with the few devotees who were helping"],
        ["265", 1750, 1143, "The temple land during construction"],
        ["125", 2000, 1580, "Śrīla Gurudeva laying the concrete"],
        ["254", 1410, 999, "Seated among the building work"],
        ["120", 2000, 1394, "Kīrtana in the unfinished hall"],
        ["54", 1006, 1300, "ISKCON Bhubaneswar"],
      ]),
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
      subtitle: "Śrī Śrī Rādhā-Gopāl Jiu Mandira", region: "Gadei Giri, via Balikuda, Jagatsinghpur district, Odisha", cover: G("64"),
      images: shots("Gadei Giri", [
        ["64", 2000, 1750, "The new temple of Gopāl"],
        ["101", 1047, 678, "The temple of Gopāl"],
        ["62", 356, 207, "The temple of Gopāl, 1980"],
        ["15", 1047, 870, "Śrī Śrī Rādhā-Gopāl Jiu"],
        ["17", 841, 1295, "Jagulai Durgā, at the entrance to Gadei Giri"],
        ["13", 1047, 818, "Thatched houses, Gadei Giri"],
        ["11", 448, 295, "A lane in Gadei Giri"],
        ["102", 1047, 684, "House of Bhikari Giri"],
        ["27", 1047, 724, "Śrīla Gurudeva’s room"],
      ]),
      summary: "The village of his mother’s family, where he grew up in the service of Śrī Gopāl Jiu, and where he later began a new temple for Him.",
      body: [
        p("Śrīla Gurudeva spent his childhood in Gadei Giri with the Giri family, who had served Śrī Gopāl Jiu for generations and were known for their kīrtana. Gopāl Jiu remained his beloved Deity all his life; it is to Him that the devotional diary is written."),
        h("A new temple for Gopāl"),
        p("From 1989 he brought devotees here to celebrate Śrī Rādhāṣṭamī. On 15 November 1993 his cousin Ghanashyam Giri, who had served Gopāl until 1992, gave the land for a new temple, and on 17 January 1994 Śrīla Gurudeva laid its foundation stone. The temple was opened on 22 January 1999, three years after he left this world."),
        h("Coming here"),
        p("Gadei Giri is about two and a half hours by road from Bhubaneswar."),
        AS_LINK("the-temples/radha-gopaljiu-gadei-giri"),
        link("Dates: ", "ISKCON Centres directory", "https://centres.iskcon.org/centre/iskcon-gadei-giri-sri-radha-gopaljiu-mandir/"),
      ],
      links: [{ label: "Śrī Gopāl Jiu, his beloved Deity", url: "/gurudeva/radha-gopal-jiu" }, { label: "Devotional Diary", url: "/gurudeva/diaries" }],
    }),
    centre(2, "iskcon-pattamundai", "ISKCON Pattamundai", {
      subtitle: "Śrī Śrī Rādhā-Mādhava · Śrī Śrī Gaura-Nitāi", region: "Pattamundai, Kendrapada district, Odisha 754215",
      summary: "A small centre begun around 2010, which has grown under the care of HH Haladhara Swami Maharaja.",
      body: [
        p("ISKCON Pattamundai began around 2010 as a small preaching centre, looked after for some years by Jagatatma Prabhu, a disciple of Śrīla Prabhupāda. HH Haladhara Swami Maharaja then took up its care and built it up."),
        h("The Deities"),
        p("Maharaja did not install Deities at first; he hoped that Deities of the previous ācāryas would come by Their own desire. On 23 November 2018 devotees from the birthplace of Śrīla Bhaktivinoda Ṭhākura entrusted to him the daily worship of Śrī Śrī Rādhā-Mādhava, the Ṭhākura’s ancestral Deities. The next year Śrī Śrī Gaura-Nitāi came from Bhubaneswar, whom Śrīla Gurudeva had established for the travelling saṅkīrtana party."),
        h("Life at the centre"),
        p("Brahmacārīs and families serve here together. They care for Indian cows, and keep to traditional ways of farming and cooking. Pattamundai is about 17 kilometres from Kendrapada and two hours from Bhubaneswar."),
        AS_LINK("the-temples/pattamundai"),
        link("Date of 23 November 2018: ", "haladharaswami.com", "https://haladharaswami.com/"),
        link("Distances: ", "ISKCON Centres directory", "https://centres.iskcon.org/centre/pattamundai-odisha/"),
      ],
    }),
    centre(3, "iskcon-vrajapali", "ISKCON Vrajapali"),
    centre(4, "iskcon-jantaribol", "ISKCON Jantaribol", {
      subtitle: "Gaura-Nityānanda Paramārthika Sevāśrama", region: "Near Kamakhyanagar, Dhenkanal district, Odisha",
      summary: "An āśrama Śrīla Gurudeva founded in the hills of Dhenkanal in about 1984.",
      body: [
        p("Śrīla Gurudeva founded this āśrama in about 1984 near the village of Jantaribol. It is told there that a sādhu of the Alekh Mahimā tradition had once said that a great soul would come to this place."),
        h("The Deities"),
        p("Śrī Śrī Gaura-Nityānanda and Patita-pāvana Jagannātha were installed on Rāma-navamī in 1999, after Śrīla Gurudeva’s departure. The ceremony was performed by HH Bhakti Svarupa Damodara Swami and the Gajapati King of Purī, Mahārāja Dibyasingha Dev."),
        h("The āśrama today"),
        p("HH Murali Krsna Swami developed the āśrama. It now has a temple room, a guest house of two storeys, rooms for brahmacārīs, its own water supply and a boundary wall."),
        AS_LINK("the-temples/jantaribol-temple"),
      ],
    }),
    centre(5, "iskcon-jagatsinghpur", "ISKCON Jagatsinghpur", {
      subtitle: "Śrīpāṭa of Jagannāthapura, the birthplace of Śrīla Gurudeva", region: "Jagannathpur, Jagatsinghpur district, Odisha", cover: G("219"),
      images: shots("Jagannathpur", [
        ["219", 1047, 685, "The house of his birth"],
      ]),
      summary: "The village where Śrīla Gurudeva was born on 2 September 1929, and the memorial temple built in his remembrance.",
      body: [
        p("In 1999 senior disciples of Śrīla Gurudeva formed a trust to care for the place of his birth. They asked the family of his earlier life to give the land where he appeared, and in return found other land and built a house for them."),
        h("The memorial temple"),
        p("At the end of that year a great cyclone struck Odisha, and the old house was destroyed. The trust then began a memorial temple on the place. The work was given to the architect G. S. Senan, a disciple who offered to bear its cost himself, and who served this project until he left this world on 25 April 2024."),
        AS_LINK("the-temples/sripat-at-jagannathpura"),
      ],
    }),
    centre(6, "atala-goshala", "Atala Goshala", {
      subtitle: "The farm of ISKCON Bhubaneswar", region: "Atala, near Bhubaneswar, Odisha",
      summary: "Nine acres that give the temple its cows, flowers and Tulasī.",
      body: [
        p("The Atala farm belongs to the service of the Bhubaneswar temple. On its nine acres there is a goshala, and flowers and Tulasī are grown for the Deities."),
        p("About two hundred truckloads of soil were brought to raise the land, so that fruits and vegetables could be grown as well. A group of devotees lives and serves here. A larger building for the goshala has been planned, and the temple’s bakery is to move here from the Guṇḍicā temple."),
        AS_LINK("the-temples/krishna-balaram-temple-at-bhubaneswar"),
      ],
      links: [{ label: "ISKCON Bhubaneswar", url: "/gurudeva/iskcon-bhubaneswar" }],
    }),
    centre(7, "sri-rama-govinda-mandira-brahmapur", "Śrī Rāma-Govinda Mandira, Brahmapur", {
      subtitle: "Śrī Śrī Rādhā-Govinda · Śrī Śrī Sītā-Rāma and Lakṣmaṇa", region: "Brahmapur (Berhampur), Ganjam district, Odisha",
      summary: "The last temple Śrīla Gurudeva founded, for Kṛṣṇa and Rāma together.",
      body: [
        p("Late in 1995 a couple devoted to Lord Rāma met Śrīla Gurudeva in Brahmapur, a town in the south of Odisha that had no ISKCON temple. They offered him a large piece of land just outside the town, and asked him to build a temple of Lord Rāma there."),
        p("He told them that he was a devotee of Kṛṣṇa, and agreed to a temple where both Kṛṣṇa and Rāma would be worshipped. A few months later he left this world. It was his last founded project."),
        p("The foundation stone was laid in 2000 in the presence of HH Bhakti Svarupa Damodara Swami, and a small temple of Hanumān was built first. The work was led by Sripad Chaitanya Chandra Maharaja. Śrī Śrī Rādhā-Govinda, Sītā-Rāma and Lakṣmaṇa are worshipped there."),
        AS_LINK("the-temples/brahmapura-sri-rama-govinda-mandir"),
      ],
      links: [{ label: "Sripad Chaitanya Chandra Maharaja", url: "/gurudeva/disciples/sripad-chaitanya-chandra-maharaja" }],
    }),
    centre(8, "dandabhanga", "Daṇḍabhaṅga, Chandanpur", {
      subtitle: "Śrī Caitanya Daṇḍabhaṅga Līlā-kuñjāśrama", region: "Chandanpur, Puri district, Odisha 752012",
      summary: "A place of Śrī Caitanya Mahāprabhu’s pastimes, cared for by Śrīla Gurudeva’s disciple Sripad Sacinandana Das.",
      body: [
        p("The name Daṇḍabhaṅga recalls the pastime in which Lord Nityānanda broke the sannyāsa staff of Śrī Caitanya Mahāprabhu on the way to Purī."),
        p("Śrīla Gurudeva had told his disciple Sacinandana Das that a place of Mahāprabhu’s pastimes would come to him for service. In 1996, after Śrīla Gurudeva’s departure, Sadhu Haridas Sen Babaji showed him this place and asked him to care for it. He served it for the rest of his life. The āśrama is run by a society of its own."),
        AS_LINK("the-temples/danda-bhanga-ashram"),
      ],
      links: [{ label: "Sripad Sacinandana Das", url: "/gurudeva/disciples/sripad-sacinandana-das" }],
    }),
  ],
};
