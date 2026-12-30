/* The words of the page about Śrī Gopāl Jiu. Every fact and every quotation comes from the book "Gopal Jiu, the Beloved Deity of
   Srila Gour Govinda Swami" (compiled by Mādhavānanda Dāsa, Gopal Jiu Publications, third edition, 2004), which is on this site.
   Quotations are printed as they stand there. */
const P = "/photos/gallery/large";
export const BOOK = "/books/gopal-jiu-the-beloved-deity-of";

/** The first verse of the book. Sanskrit letters: from the invocation of the Nepali edition; the roman letters give that same text.
    Translation: the English edition, word for word. */
export const SLOKA = {
  deva: [["श्रीगोपालकथामृतं", "गुरुदेवप्रीतिपदम् ।"], ["श्रीगुरुचरितामृतं", "श्रीगोपालसुखपदम् ॥"], ["तच्चरितप्रकाशार्थ्यहं", "पतितपामरः ।"], ["गोपालकरुणालेशः", "केवलं मम सम्बलम् ॥"]],
  roman: ["śrī-gopāla-kathāmṛtaṁ gurudeva-prīti-padam", "śrī-guru-caritāmṛtaṁ śrī-gopāla-sukha-padam", "tac-carita-prakāśārthy ahaṁ patita-pāmaraḥ", "gopāla-karuṇā-leśaḥ kevalaṁ mama sambalam"],
  first: "The nectarean topics of Gopal bring pleasure to my Gurudeva, and the descriptions of the nectarean pastimes of Gurudeva bring happiness to Gopal.",
  second: "Being wicked and fallen, I have no ability to write of these topics. The mercy of Gopal is my only strength.",
};

export type Step = { place: string; title: string; text: string; quote?: string; by?: string; view: "all" | "road" | "odisha" | "home"; at: number; img?: string };
export const STEPS: Step[] = [
  { place: "Vṛndāvana", title: "Carried in a cloth bag", view: "all", at: 0, text: "More than 250 years ago Gopāl was with a renounced Vaiṣṇava in Vṛndāvana, who carried Him in the bag on his shoulder. By day he begged. In the evening he cooked whatever he had been given and offered it to Gopāl." },
  { place: "Vṛndāvana, at night", title: "Gopāl chooses where He will live", view: "all", at: 0, quote: "You take me to Gopal Giri, the son of Gadai Giri.", by: "Gopāl, in a dream", text: "The Vaiṣṇava thought it was only a dream. A few days later Gopāl came again, and this time He beat him on the legs with a cane. The wounds, He said, would heal only when Gopal Giri touched them." },
  { place: "The road to Purī", title: "Two and a half months on foot", view: "road", at: 0.55, text: "There was no train and no bus. With wounded legs, and Gopāl in his bag, the Vaiṣṇava walked from Vṛndāvana to Jagannātha Purī." },
  { place: "Jagannātha Purī", title: "The one who had been longing for Him", view: "odisha", at: 0.955, quote: "You wanted Gopal to worship. So Gopal has come from Vrindavan.", by: "The Vaiṣṇava to Gopal Giri", text: "Gopal Giri was the cashier of Lord Jagannātha’s temple. Year after year he had asked devotees coming from Vṛndāvana to bring him a Deity of Gopāl, and no one ever did. He touched the wounded legs, and they were healed." },
  { place: "Gaḍeigiri", title: "Home, with kīrtana", view: "home", at: 1, text: "Gopal Giri left the king’s service. A kīrtana party came from his village to bring Gopāl to His new home, a temple of mud walls. Śrīmatī Rādhārāṇī was installed beside Him, and the Vaiṣṇava stayed to serve Him for twenty years.", img: `${P}/13.webp` },
];

export type Keeper = { name: string; years: string; text: string; quote?: string; img?: string; alt?: string; w?: number; h?: number };
export const KEEPERS: Keeper[] = [
  { name: "Gadai Giri", years: "Village founded in 1695", text: "He sold brass from door to door and sang kīrtana in the villages at night. Walking in the forest with a sādhu he heard birds, a flute, ankle bells and a conch shell. There he built a house and a small temple, and the village took his name.", quote: "Where such auspicious sounds are heard, Krishna Himself is present.", img: `${P}/11.webp`, w: 448, h: 295, alt: "A lane in Gaḍeigiri" },
  { name: "Gopal Giri", years: "About 1720 to 1805", text: "Each day he read Śrīmad-Bhāgavatam on the twenty-two steps of Lord Jagannātha’s temple, and longed for a Deity of Gopāl. Gopāl came to him from Vṛndāvana, and he brought Him home.", img: `${P}/21.webp`, w: 803, h: 1198, alt: "Śrī Gopāl Jiu" },
  { name: "Dinabandhu Giri", years: "About 1745 to 1830", text: "He was a master of oḍiśī-kīrtana, the style of Śyāmānanda and Rasikānanda Prabhus. So many invited the family to teach that the Giris became known as kīrtana gurus.", img: `${P}/209.webp`, w: 448, h: 291, alt: "The Giri family in kīrtana" },
  { name: "Abhiram Giri", years: "About 1770 to 1860", text: "People mocked him because the son of a kīrtana guru could not sing. On his way to pray to Gopāl he met Jagulai Durgā, the protector of the village, coming for Gopāl’s darśana. She blessed him that whenever he sang, everyone would love to hear it.", img: `${P}/17.webp`, w: 841, h: 1295, alt: "Jagulai Durgā, at the entrance to Gaḍeigiri" },
  { name: "Bhagavat Charan Giri", years: "About 1795 to 1877", text: "One night a man who had come to serve Gopāl stole Him away. Gopāl called out in a dream, and was found lying on the ground a short distance from the temple.", quote: "This person is stealing Me away! Come immediately and rescue Me." },
  { name: "Bhikari Giri", years: "About 1825 to 1908", text: "His name means one who begs. At thirty he left home, took sannyāsa and went to Vṛndāvana, where he spent the rest of his life in bhajana.", img: `${P}/102.webp`, w: 1047, h: 684, alt: "The house of Bhikari Giri in Gaḍeigiri" },
  { name: "Govinda Giri", years: "About 1845 to 1933", text: "When he began to sing, people could not stay away. They gave up their sleep to come and listen. He took his small son Bauri with him wherever he went." },
  { name: "Bauri Giri", years: "1870 to 1939", text: "He is remembered as a premī-bhakta. He ate nothing that had not been offered to Gopāl. Once he stood before Him and saw that He had caught a cold: the priest had offered all the bananas at one time. So Bauri Giri offered Him medicine. To those who cooked for Gopāl he would say:", quote: "Be attentive in your service." },
  { name: "Gopinath Giri", years: "Until 1967", text: "The eldest son of Bauri Giri, always singing bhajanas for Gopāl. He and his brother Jagannath took their sister’s son, young Braja-bandhu, with them to kīrtana.", img: `${P}/50.webp`, w: 304, h: 222, alt: "The house of Gopinath Giri" },
  { name: "Ghanashyam Giri", years: "After his father", text: "He kept every festival going through years of difficulty, often alone. He had made one promise: he would give Gopāl to Śrīla Gurudeva only when Gopāl Himself asked for it.", img: `${P}/58.webp`, w: 1047, h: 1150, alt: "Ghanashyam Giri" },
  { name: "Śrīla Gurudeva", years: "From 1993", text: "The son of Bauri Giri’s daughter Pata-devi, who swept Gopāl’s temple, made His garlands and cooked for Him from her early childhood. As a boy he served Gopāl here. In 1993 Gopāl was placed in his care.", quote: "From my boyhood this deity has occupied my heart.", img: `${P}/42.webp`, w: 1307, h: 2000, alt: "Śrīla Gurudeva after taking sannyāsa" },
];

export const LIFE: { when: string; title: string; text: string; quote?: string; href?: string; link?: string }[] = [
  { when: "Boyhood", title: "The first service of the day", text: "He cleaned Gopāl’s temple, picked flowers for His worship, made garlands, and recited verses and songs for His pleasure. He would never take any food that was not offered to Gopāl." },
  { when: "Every day", title: "A letter to Gopāl", text: "Each page of his diary was written to Him. It opened with the same words, and closed with a prayer for prema-bhakti.", quote: "By the mercy of Prabhu Gopal, this day was spent thus...", href: "/gurudeva/diaries", link: "Open the Devotional Diary" },
  { when: "1974", title: "He asks Gopāl’s permission", text: "Leaving home, he came first to Gaḍeigiri and slept in Gopāl’s temple. Before morning he woke one of the devotees. He took the name Gour Gopal, after his beloved Deity.", quote: "I have received Gopal’s order. I’ll be a sannyāsī." },
  { when: "Travelling", title: "Gopāl goes with him", text: "Before every long journey he came to Gaḍeigiri for Gopāl’s blessings, and he carried His picture everywhere. If his servant forgot to set it out, he would ask:", quote: "Where is Gopal?" },
  { when: "9 February 1996", title: "His last word", text: "In Māyāpura he asked for the picture of Gopāl Jiu. The devotees were singing. He looked at it with love, and spoke His name.", quote: "Gopal!" },
];

export const NIGHT = {
  gurudeva: { time: "2:00", place: "Bhubaneswar", scene: "Śrīla Gurudeva was translating the Bhāgavatam into Oriya, and dozed off for a few moments.", lines: [
    ["g", "You installed Radha-Gopinath here. Has Gopinath replaced Me in your life?"], ["g", "Is Gopinath the same for you as Me?"], ["h", "No.", "Śrīla Gurudeva, with folded hands"],
    ["g", "Gadeigiri is the house of My devotees. They have no wealth, but their mind is always on Me. Even if they only offer Me a tulasī leaf and a little water I am happy there."]] },
  ghanashyam: { time: "2:30", place: "Gaḍeigiri", scene: "Ghanashyam Giri was asleep. Gopāl came and stood near his head.", lines: [
    ["g", "Why are you sleeping? Wake up! So many troubles have come to you, but have you felt any difficulty? No, because I am always behind you."], ["g", "Gour Govinda Swami is your own relative. Why don’t you give Me to him? So, now tell Me, will you give Me or not?"], ["h", "Yes. Yes. I will give. I will give.", "Ghanashyam Giri"]] },
};

export const FESTIVALS: [string, string, string][] = [
  ["January to February", "Vasanta-pañcamī", "The first day of spring, and the day the temple of Śrī Śrī Rādhā-Gopāl Jiu was opened."],
  ["February to March", "Disappearance day of Śrīla Gurudeva", "The fifth day of the dark fortnight of the month of Govinda."],
  ["Gaura-pūrṇimā", "Dola-yātrā", "For seven days Rādhā and Gopāl visit the homes of devotees by palanquin. On the last day all the Deities of the area meet in one place."],
  ["March to April", "Vasanta-rāsa", "They come out to the temple courtyard and hear the traditional līlā-kīrtana of Odisha, on the full moon day."],
  ["April to May", "Candana-yātrā", "For twenty-one summer days They are cooled with sandalwood paste, and taken for a boat ride in the evening."],
  ["May to June", "Snāna-yātrā", "The public bathing of Lord Jagannātha, on the full moon day."],
  ["August to September", "Janmāṣṭamī and Rādhāṣṭamī", "With the appearance days of Śrīla Prabhupāda and of Śrīla Gurudeva in the same season."],
  ["October to November", "Śarad-rāsa", "Kept like Vasanta-rāsa, on the full moon that ends the month of Kārtika."],
];

export const DARSANA = [[`${P}/218.webp`, 987, 1172, "Śrī Gopāl Jiu"], [`${P}/16.webp`, 1163, 2000, "Śrī Gopāl Jiu"], [`${P}/15.webp`, 1047, 870, "Śrī Śrī Rādhā-Gopāl Jiu"], [`${P}/21.webp`, 803, 1198, "Śrī Gopāl Jiu"], [`${P}/31.webp`, 1047, 716, "Śrī Śrī Rādhā-Gopāl Jiu"]].map(([url, w, h, caption]) => ({ url: url as string, w: w as number, h: h as number, caption: caption as string }));
export const SECTIONS: [string, string][] = [["sloka", "The śloka"], ["journey", "How He came"], ["family", "Who served Him"], ["life", "Śrīla Gurudeva and Gopāl"], ["night", "The two dreams"], ["temple", "His temple"], ["place", "His village"], ["darsana", "Darśana"], ["festivals", "Festivals"], ["books", "Books"]];
