/* Names, short facts and links taken from Ananda Sambada (gourgovindaswami.org), a site kept by disciples of
   Śrīla Gurudeva. Everything is told here in our own words; the accounts themselves are read there. An address that begins with / is a page of this website.
   Wherever this material is shown, the credit below is shown with it. */
export const AS = "https://www.gourgovindaswami.org";
export const AS_CREDIT = { label: "Ananda Sambada", url: `${AS}/home`, host: "gourgovindaswami.org" };

/** Accounts of his life and pastimes: [title, by whom or what it is, a line about it, address]. */
export type Account = { title: string; by: string; text: string; url: string };
export const ACCOUNTS: { title: string; items: Account[] }[] = [
  { title: "With Śrīla Prabhupāda", items: [
    { title: "How he came to Śrīla Prabhupāda", by: "Taptajīvanam, from Ananda Sambada", text: "The search, the first meeting at Ramaṇa-reti in Vṛndāvana, and sannyāsa.", url: "/teachings/articles/how-he-came-to-srila-prabhupada" },
    { title: "Three instructions, and a mud hut in Bhubaneswar", by: "Taptajīvanam, from Ananda Sambada", text: "The order of his Guru, and the twenty years he gave to it.", url: "/teachings/articles/three-instructions-and-a-mud-hut" },
    { title: "Krishna sent him", by: "Ananda Sambada", text: "Śrīla Prabhupāda’s words about him, and what they came to mean.", url: "/gurudeva/srila-prabhupada" },
  ] },
  { title: "His life", items: [
    { title: "His early life", by: "Taptajīvanam, from Ananda Sambada", text: "From his childhood in the service of Gopāl to the night he left home.", url: "/teachings/articles/his-early-life" },
    { title: "Śrīla Gour Govinda Swami Carita", by: "Kalakantha Das", text: "His life told as a carita, chapter by chapter.", url: "/books/srila-gour-govinda-swami-carita" },
    { title: "Gopal Jiu, his beloved Deity", by: "Ananda Sambada", text: "The Deity of Gadei Giri to whom he wrote and prayed all his life.", url: "/gurudeva/radha-gopal-jiu" },
  ] },
  { title: "His disappearance pastimes", items: [
    { title: "His last days", by: "Taptajīvanam, from Ananda Sambada", text: "January and February 1996, told from the accounts of those who were there.", url: "/teachings/articles/his-last-days" },
    { title: "Lila Avatar Prabhu remembers", by: "Lila Avatar Das", text: "A disciple’s account of the last days and of 9 February 1996.", url: `${AS}/the-disappearance-pastimes/lila-avatar-prabhu-remembers` },
    { title: "Remembrances of Madanalasa Devi Dasi", by: "Madanalasa Devi Dasi", text: "Her memories, and her thoughts on why Śrīla Gurudeva left.", url: `${AS}/the-disappearance-pastimes/remembrances-of-srimati-madanalasa-devi-dasi` },
    { title: "Recollections of Vaijayanti-mala Dasi", by: "Vaijayanti-mala Dasi", text: "What she saw and heard at Māyāpur.", url: `${AS}/the-disappearance-pastimes/recollections-by-vaijayanti-mala-dasi` },
    { title: "From “When Good Fortune Arises”", by: "Gopal Jiu Publications", text: "The passage of the book that tells of his departure.", url: `${AS}/the-disappearance-pastimes/from-when-good-fortune-arises` },
    { title: "From “A Life Sketch”", by: "Parantapa, Raghava Pandit and Gokuldas Prabhus", text: "Three devotees on the same days.", url: `${AS}/the-disappearance-pastimes/from-a-life-sketch-by-parantapa-raghava-pandit-and-gokuldas-prabhus` },
  ] },
  { title: "Prayers to him", items: [
    { title: "Śrī Gour Govinda Svāmyaṣṭakam", by: "Kalakantha Das", text: "Eight verses in his praise, and what each of them says.", url: "/gurudeva/glorifications/sri-gour-govinda-svamyastakam" },
  ] },
];
