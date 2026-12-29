/* Fixed words of the new home screen. His three instructions are exactly as published (see gurudeva-instructions.tsx). */
export type MenuGroup = { title?: string; links: [label: string, href: string][] };
export type Menu = { label: string; all: [label: string, href: string]; groups: MenuGroup[] };

export const MENU: Menu[] = [
  { label: "Śrīla Gurudeva", all: ["Everything about him", "/gurudeva"], groups: [
    { title: "His life", links: [["Who is Śrīla Gurudeva?", "/gurudeva/who-is-srila-gurudeva"], ["Life timeline", "/gurudeva/timeline"], ["Devotional Diary", "/gurudeva/diaries"], ["Śrī Gopāl Jiu", "/gurudeva/radha-gopal-jiu"], ["Śrīla Prabhupāda", "/gurudeva/srila-prabhupada"]] },
    { title: "Remembrance", links: [["Gallery", "/gurudeva/gallery"], ["Memories and pastimes", "/gurudeva/memories"], ["His disciples", "/gurudeva/disciples"], ["Letters", "/gurudeva/letters"], ["Places of remembrance", "/gurudeva/places-of-remembrance"]] },
  ] },
  { label: "Listen & Watch", all: ["All his teachings", "/teachings"], groups: [{ links: [["Audio lectures", "/teachings/audio"], ["Videos", "/teachings/videos"], ["Kīrtanas and bhajanas", "/teachings/kirtans"], ["Transcriptions", "/teachings/transcriptions"]] }] },
  { label: "Read", all: ["All his teachings", "/teachings"], groups: [{ links: [["Books", "/teachings/books"], ["Magazines", "/teachings/magazines"], ["Articles", "/teachings/articles"], ["Quotes", "/teachings/quotes"], ["Teachings by subject", "/tattva"]] }] },
  { label: "About", all: ["About the archive", "/about"], groups: [{ links: [["Śrīla Guru Mahārāja", "/about/founder"], ["Our Thank List", "/thank-list"], ["Calendar", "/resources/vaishnava-calendar"], ["Digital WebFolio", "/webfolio"], ["Contact", "/about/contact"]] }] },
];

export const THREE = [
  { n: "1", lead: "One is that", bold: "I want to preach to the preachers.", rest: "It causes me so much pain to see the devotees falling down and going away." },
  { n: "2", lead: "The second point is that", bold: "I want to show how everything is in Śrīla Prabhupāda’s books.", rest: "Those persons who are saying that Śrīla Prabhupāda only gave ABC, cause me so much pain in my heart, thus I want to make them silent." },
  { n: "3", lead: "The third thing is that", bold: "I want to show how all the tattvas, higher teachings, are in ISKCON,", rest: "so there is no need to go anywhere else." },
];
