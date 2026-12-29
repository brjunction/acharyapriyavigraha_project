/* Names, short facts and links taken from Ananda Sambada (gourgovindaswami.org), a site kept by disciples of
   Śrīla Gurudeva. Only names and a line in our own words are given here; the accounts themselves are read there.
   Wherever this material is shown, the credit below is shown with it. */
export const AS = "https://www.gourgovindaswami.org";
export const AS_CREDIT = { label: "Ananda Sambada", url: `${AS}/home`, host: "gourgovindaswami.org" };

/** Accounts of his life and pastimes: [title, by whom or what it is, a line about it, address]. */
export type Account = { title: string; by: string; text: string; url: string };
export const ACCOUNTS: { title: string; items: Account[] }[] = [
  { title: "With Śrīla Prabhupāda", items: [
    { title: "With Śrīla Prabhupāda", by: "Several devotees", text: "How he came to Śrīla Prabhupāda at Ramaṇa-reti in Vṛndāvana, how he received sannyāsa, and the days in Bhubaneswar.", url: `${AS}/with-srila-prabhupada` },
    { title: "Krishna sent him", by: "Ananda Sambada", text: "Śrīla Prabhupāda’s words about him, and what they came to mean.", url: `${AS}/krishna-sent-him` },
  ] },
  { title: "His life", items: [
    { title: "A brief life story", by: "Ananda Sambada", text: "From his childhood at Gadei Giri to his samādhi at Bhubaneswar.", url: `${AS}/a-brief-life-story` },
    { title: "Śrīla Gour Govinda Swami Carita", by: "Kalakantha Das", text: "His life told as a carita, chapter by chapter.", url: `${AS}/the-carita-srila-gour-govinda-swami-carita` },
    { title: "Gopal Jiu, his beloved Deity", by: "Ananda Sambada", text: "The Deity of Gadei Giri to whom he wrote and prayed all his life.", url: `${AS}/the-disappearance-pastimes/gopal-jiu-beloved-deity-of-srila-gour-govinda-swami` },
  ] },
  { title: "His disappearance pastimes", items: [
    { title: "Lila Avatar Prabhu remembers", by: "Lila Avatar Das", text: "A disciple’s account of the last days and of 9 February 1996.", url: `${AS}/the-disappearance-pastimes/lila-avatar-prabhu-remembers` },
    { title: "Remembrances of Madanalasa Devi Dasi", by: "Madanalasa Devi Dasi", text: "Her memories, and her thoughts on why Śrīla Gurudeva left.", url: `${AS}/the-disappearance-pastimes/remembrances-of-srimati-madanalasa-devi-dasi` },
    { title: "Recollections of Vaijayanti-mala Dasi", by: "Vaijayanti-mala Dasi", text: "What she saw and heard at Māyāpur.", url: `${AS}/the-disappearance-pastimes/recollections-by-vaijayanti-mala-dasi` },
    { title: "From “When Good Fortune Arises”", by: "Gopal Jiu Publications", text: "The passage of the book that tells of his departure.", url: `${AS}/the-disappearance-pastimes/from-when-good-fortune-arises` },
    { title: "From “A Life Sketch”", by: "Parantapa, Raghava Pandit and Gokuldas Prabhus", text: "Three devotees on the same days.", url: `${AS}/the-disappearance-pastimes/from-a-life-sketch-by-parantapa-raghava-pandit-and-gokuldas-prabhus` },
  ] },
  { title: "Prayers to him", items: [
    { title: "Śrī Gour Govinda Svāmyaṣṭakam", by: "Ananda Sambada", text: "Eight verses in his praise.", url: `${AS}/prayers/sri-gour-govinda-swamyastakam` },
  ] },
];

/* His disciples as named on “Some Disciples” and “Departed God Brothers and Sisters”: name | service | country. */
const S = (t: string) => t.trim().split("\n").map((l) => { const [name, summary = "", country = ""] = l.split("|").map((x) => x.trim()); return { name, summary, country }; });
export const DISCIPLES = S(`
HH Bhakti Prana Gopinath Swami | Serves in Cuttack; preached in Indonesia | India
HH Bhakti Vilakshana Atmaramananda Krishna Caitanya Swami
HH Murali Krsna Swami
HH Bhakti Nilachal Swami
HH Bhakti Vedanta Muni Maharaja
HH Bhakti Dayita Adipurusa Swami | Served as pūjārī at Bhubaneswar | India
Patita Pavana Das | Engineer of the Bhubaneswar and Gadei Giri temples | India
Nimai Pandit Das | Tattva Vicara Publications
Manjmedha Devi Dasi | Tattva Vicara Publications
Madhavananda Das | Editor, Gopal Jiu Publications | India
Gunacuda Devi Dasi | | United Kingdom
Titiksu Das
Jayanti Sri Devi Dasi
Purusottama Tirtha Das | Serves in Antwerp | Belgium
Puskaraksa Das | His first Western disciple | France
Satwatpati Das | Co-president, ISKCON Bhubaneswar | India
Nru Hari Das | Serves in Seattle | USA
Jagannath Misra Das | Translates from Oriya | India
Nalini Devi Dasi | Media services since 1996
Anupama Das
Madanalasa Devi Dasi | Has written her memories of him
Lila Avatar Das | Has written his memories of him | USA
Rasikananda Das | Serves in Māyāpur | India
Navadvipa Candra Das
Sujata Devi Dasi | | United Kingdom
Sankara Pandit Das | Serves at Pattamundai | India
Sripati Das
Gokulananda Das | Serves at Gadei Giri | India
Rambhadra Das | Mṛdaṅga player
Krishnagati Das
Gopal Krishna Das
Umapati Das
Jagat Pati Das | | Belgium
Madan Mohan Das
Mahaprabhu Das
Bisnupriya Devi Dasi
Vanamali Pandit Das | Guru Gouranga Press
Jagajivana Das
Parama Purusha Das | Painter
Purandar Acarya Das | Serves in Purī | India
Anuradha Devi Dasi | Author of “From Crow to Swan”
Premanidhi Das
Subala Sakha Das
Sarvajna Das | His pūjārī at Bhubaneswar | India
Stabira Das
Sindura Devi Dasi
Samihana Das | His personal servant | India
Satyananda Bharati Das
Caitanyananda Das | | Singapore
Ujjvala Nilamani Das | Keeps the temple accounts | India
Murari Gupta Das
Satyabhama Devi Dasi | Serves the Deities | India
Prajapati Das | Makes garlands for the Deities | India
Sri Rama Pandit Das
Isvara Das | Touchstone Media
Saunaka Das
Bhadrakirti Das
Ameyatma Das
Sitapati Das
Ramakanta Das
Radha Vinode Das | Serves in Cuttack | India
Sandha Devi Dasi | Serves in Cuttack | India
Dindayal Das
Barangaja Devi Dasi
Sarada Devi Dasi | West Bengal | India
Madhaba Das
Narayana Das
Suprema Devi Dasi
Subarna Manjari Devi Dasi
Adwaitasimha Das | Serves in Ahmedabad | India
Svadha Devi Dasi | Serves in Ahmedabad | India
Damini Devi Dasi | Serves in Māyāpur | India
Premananda Das
Bani Krsna Das
Gopinath Acarya Das
Sumangala Devi Dasi
Urmila Devi Dasi | Serves in Purī | India
Rama Vallabha Das | Served as pūjārī
Ajita Das | Serves in Vṛndāvana | India
Gunarnava Das | Kīrtana at Bhubaneswar | India
Sughanda Devi Dasi
Kasinath Pandit Das
Narahari Das
Caturatma Das
Manimala Devi Dasi
Sankarsana Das
Rasa Manjari Devi Dasi
`);
export const DEPARTED = S(`
HH Acarya Ratna Swami
HH Swayambhu Swami
Manjubhasini Devi Dasi
Manjulata Devi Dasi
Mahesh Pandit Das
Ananta Padmanabha Das
Adideva Das
Trivikrama Das
Goloka Vrndavana Das
Vrajavasini Devi Dasi
Brahmanyadeva Das
Dhruva Maharaja Das
Acyutananda Das
Akincana Das
Kalahansi Devi Dasi
Srivas Pandit Das
Yamuna Devi Dasi
Misra Purandara Das
Simhanana Das
Sadhu Hrdoya Das
Tapana Misra Das
Kamala Devi Dasi
Bidyanidhi Das
Lila Rupa Dasi
Bhakti Prema Das
Ranganath Das
Kalakantha Das | Wrote the Śrīla Gour Govinda Swami Carita
Syamasundara Das
Raghubar Das
Vasudeva Das
Aparajita Devi Dasi
Jaya Gopala Das
Dina Syama Das
Sachimayi Devi Dasi
Bhupati Das
Srigarbha Das
Bhanu Das
Sarbeswar Das
Nursinghananda Das
Manohar Das
Kamadeva Das
Hayasirsa Das
Ratnakar Pandit Das
Lokanath Das
Sulava Devi Dasi
`);
