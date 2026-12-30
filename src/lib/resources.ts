/* The Resources pages: links, apps, updates. Plain data so they are easy to change. */
export type RLink = { title: string; url: string; desc: string; tag?: string; soon?: boolean };
export type RPage = { title: string; intro: string; groups: { title?: string; links: RLink[] }[]; note?: string };

const HNV = "https://www.harinamamrta-vyakaranam.com";
export const SOCIAL: RLink[] = [
  { title: "Taptajīvanam on YouTube", url: "https://www.youtube.com/@taptajivanam", desc: "Lectures, kīrtanas and daily clips of Śrīla Gurudeva", tag: "YouTube" },
  { title: "Taptajīvanam on Instagram", url: "https://www.instagram.com/taptajivanam", desc: "Daily quotes and short clips", tag: "Instagram" },
  { title: "Taptajīvanam on Facebook", url: "https://www.facebook.com/tapta.jivanam", desc: "News, quotes and programmes", tag: "Facebook" },
  { title: "Taptajīvanam WhatsApp group", url: "https://chat.whatsapp.com/I8oPWbXQt9c7mTpken8eF6", desc: "Receive the daily offering on your phone", tag: "WhatsApp" },
  { title: "Śrīla Haladhara Swāmī Guru Mahārāja on YouTube", url: "https://www.youtube.com/results?search_query=Haladhara+Swami", desc: "Classes and kīrtanas of the founder of Taptajīvanam", tag: "YouTube" },
];
export const PUBLICATIONS: RLink[] = [
  { title: "Gopal Jiu Publications", url: "https://gopaljiu.org", desc: "Books, Bindu newsletters and the life of Śrīla Gurudeva", tag: "Publisher" },
  { title: "Gopaljiu Publications news", url: "https://gopaljiunews.blogspot.com", desc: "News and reports from Gopal Jiu Publications", tag: "News" },
  { title: "Tattva Vicāra Publications", url: "https://issuu.com/tvpbooks", desc: "Kṛṣṇāliṅgita Vigraha and other books, to read online", tag: "Publisher" },
];

export const RESOURCES: Record<string, RPage> = {
  "mobile-app": { title: "Android app", intro: "The Taptajīvanam app for Android: lectures, books, the diary and photographs of Śrīla Gurudeva on your phone. Download and install it in three steps.", groups: [] },
  "windows-app": { title: "Windows app", intro: "The Windows app is the WebFolio: the whole archive in one window, searchable and readable without internet.", groups: [{ links: [
    { title: "Download the WebFolio for Windows", url: "/webfolio/download", desc: "Install it from your browser in one click, and keep it offline" },
    { title: "Open the WebFolio in the browser", url: "/webfolio", desc: "Read and search without installing anything" },
  ] }], note: "In Chrome or Edge, open the WebFolio and press the install button in the address bar — it then opens like any other Windows program." },
  "publication-websites": { title: "Publication websites", intro: "Where Śrīla Gurudeva’s books and newsletters are published.", groups: [{ links: PUBLICATIONS }] },
  websites: { title: "More websites", intro: "Good places elsewhere to read and learn.", groups: [
    { title: "Śrīla Prabhupāda", links: [{ title: "Vedabase", url: "https://vedabase.io", desc: "Śrīla Prabhupāda’s books, online", tag: "Books" }, { title: "Prabhupāda Vāṇī", url: "https://prabhupadavani.org", desc: "Lectures, conversations and letters", tag: "Audio" }] },
    { title: "Study", links: [{ title: "Harināmāmṛta-vyākaraṇam", url: HNV, desc: "Śrīla Jīva Gosvāmī’s grammar, scriptures with commentaries, bhajans and dictionaries", tag: "Study" }] },
    { title: "Śrīla Gurudeva", links: PUBLICATIONS },
  ] },
  "social-media": { title: "Social media", intro: "Follow Taptajīvanam for the daily offering of Śrīla Gurudeva’s words.", groups: [{ links: SOCIAL }] },
  "taptajivanam-youtube": { title: "Taptajīvanam YouTube", intro: "Lectures, kīrtanas and short clips.", groups: [{ links: [SOCIAL[0], { title: "Videos on this website", url: "/teachings/videos", desc: "Every video, sorted by year, place and type" }] }] },
};

/** What has changed on the website. New updates are added from Studio › Announcements. */
export type SiteUpdate = { date: string; title: string; text: string; href?: string; img?: string; pos?: string; phone?: boolean };
export const SITE_UPDATES: SiteUpdate[] = [
  { date: "2026-12-30", title: "Smṛti Bhavan, everything in one place", text: "His photographs, diary, letters, recordings, memories, belongings and places on one page, by kind, by year and by place.", href: "/gurudeva/smriti-bhavan", img: "/photos/gallery/small/119.webp", pos: "50% 12%" },
  { date: "2026-12-30", title: "A 24-hour radio", text: "Śrīla Gurudeva’s lectures and bhajanas, playing day and night.", href: "/teachings/radio", img: "/photos/radio-studio-sm.webp", pos: "50% 0%" },
  { date: "2026-12-30", title: "Nearly 700 more lectures", text: "Recordings of many more years and places, with scripture, date and place.", href: "/teachings/audio", img: "/photos/gallery/small/222.webp", pos: "50% 0%" },
  { date: "2026-12-30", title: "His life, year by year", text: "The life timeline is new, with a map of the countries where he preached.", href: "/gurudeva/timeline", img: "/photos/gallery/small/226.webp", pos: "50% 34%" },
  { date: "2026-12-30", title: "Pastimes, glorifications and Vyāsa-pūjā", text: "Those who knew him remember him, and the offerings written to him over the years.", href: "/gurudeva/pastimes-and-glorifications", img: "/photos/gallery/small/191.webp", pos: "50% 28%" },
  { date: "2026-12-29", title: "The Taptajīvanam app for Android", text: "Lectures and bhajans with your own playlists, books, the diary, the gallery and Smṛti Bhavan, on your phone.", href: "/resources/mobile-app", img: "/app/listen.webp", phone: true },
  { date: "2026-12-29", title: "The gallery of his photographs", text: "More than two hundred photographs in fourteen albums, to see at once or one by one, and to download.", href: "/gurudeva/gallery", img: "/app/gallery.webp", phone: true },
  { date: "2026-10-31", title: "Articles and magazines", text: "Articles by author, section and series, and magazines with every issue, its cover, the whole issue and its contents.", href: "/teachings/articles", img: "/photos/gallery/small/114.webp", pos: "50% 38%" },
  { date: "2026-10-31", title: "His Diary, newly arranged", text: "Volumes by year, months and days, “On this day”, search, and the original beside the translation.", href: "/gurudeva/diaries", img: "/app/diary.webp", phone: true },
  { date: "2026-10-31", title: "A new audio player", text: "Pop it out, read the transcription while you listen, change speed and volume, and use keyboard shortcuts.", href: "/teachings/audio" },
  { date: "2026-10-31", title: "Books, with four readers", text: "Classic, Focus, Pages and Side by side, with night colours, fonts, bookmarks, search and translations.", href: "/teachings/books", img: "/app/read.webp", phone: true },
  { date: "2026-10-30", title: "Tattva and quotes", text: "Every subject with its quotes, lectures, videos and articles, and the quotes by topic, A to Z.", href: "/tattva" },
];
