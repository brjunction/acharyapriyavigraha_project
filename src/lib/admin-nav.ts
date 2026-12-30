import { WEBFOLIO } from "@/lib/webfolio-on";
import { Library, Headphones, Music, Clapperboard, Quote, BookOpen, FileText, Newspaper, BookMarked, CalendarDays, NotebookPen, History, HandHeart, Trash2, Gift, Image, MapPin, Package, Mail, IdCard, Landmark, GitBranch, Crown, ToggleRight, PanelsTopLeft, Megaphone, Images, Users, Settings, Lotus, Network, type LucideIcon } from "./admin-icons";

export type AdminLink = { href: string; label: string; icon: LucideIcon; desc: string; more?: string };
export type AdminGroup = { key: string; label: string; desc: string; icon: LucideIcon; links: AdminLink[] };

/** The Studio, sorted by what a person wants to do. Used by the sidebar, the search and the Studio home.
    `more` holds other words people may type to find a page (never shown). */
const GROUPS: AdminGroup[] = [
  { key: "listen", icon: Headphones, label: "Listen & watch", desc: "Lectures, songs and videos", links: [
    { href: "/admin/audio", label: "Audio lectures", icon: Headphones, desc: "Lectures, series and transcriptions", more: "mp3 recording cassette transcription archive.org link" },
    { href: "/admin/kirtans", label: "Kīrtanas & bhajanas", icon: Music, desc: "Songs he sang", more: "kirtan bhajan song mp3 singing" },
    { href: "/admin/videos", label: "Videos", icon: Clapperboard, desc: "YouTube videos, playlists and sections", more: "youtube playlist channel film" },
  ] },
  { key: "read", icon: BookOpen, label: "Read", desc: "Books, articles and his words", links: [
    { href: "/admin/articles", label: "Articles", icon: FileText, desc: "Write and publish articles", more: "essay write post blog author" },
    { href: "/admin/books", label: "Books", icon: BookOpen, desc: "Books to read online", more: "pdf epub word chapter import" },
    { href: "/admin/magazines", label: "Magazines", icon: Newspaper, desc: "Issues with their PDF and articles", more: "bindu gopal jiu issue pdf" },
    { href: "/admin/compilations", label: "Quotes & compilations", icon: Quote, desc: "Quotes, instructions, stories, analogies", more: "quote desire instruction verse nectar" },
    { href: "/admin/topics", label: "Tattva topics", icon: Network, desc: "Subjects that link everything together", more: "tag subject" },
  ] },
  { key: "gurudeva", icon: Lotus, label: "Śrīla Gurudeva", desc: "His life, diary and remembrance", links: [
    { href: "/admin/diary", label: "Devotional Diary", icon: NotebookPen, desc: "Prayers to Śrī Gopāl Jiu, page by page", more: "diaries prayer" },
    { href: "/admin/archive/gallery", label: "Gallery", icon: Image, desc: "Photo albums by occasion", more: "photo picture album" },
    { href: "/admin/timeline", label: "Life timeline", icon: History, desc: "Chapters and moments of his life", more: "biography event year" },
    { href: "/admin/archive/memories", label: "Memories & pastimes", icon: HandHeart, desc: "Who remembers him, and what", more: "remembrance story" },
    { href: "/admin/archive/glorifications", label: "Glorifications", icon: Gift, desc: "By disciples and Vaiṣṇavas" },
    { href: "/admin/archive/vyasapuja", label: "Vyāsa-pūjā", icon: Lotus, desc: "Offerings, year by year", more: "offering poem" },
    { href: "/admin/archive/letters", label: "Letters", icon: Mail, desc: "With Śrīla Prabhupāda, disciples and others" },
    { href: "/admin/archive/disciples", label: "Disciples", icon: IdCard, desc: "Biographies and their memories" },
    { href: "/admin/archive/belongings", label: "Personal belongings", icon: Package, desc: "Smṛti Bhavan: items he used", more: "smriti bhavan museum" },
  ] },
  { key: "places", icon: Landmark, label: "Places & projects", desc: "Temples, projects and holy places", links: [
    { href: "/admin/archive/places", label: "Places of remembrance", icon: MapPin, desc: "Where he was born, lived and preached" },
    { href: "/admin/archive/centres", label: "Temples & goshala", icon: Landmark, desc: "Article and photos of each temple", more: "iskcon bhubaneswar gadei giri" },
    { href: "/admin/archive/projects", label: "Projects", icon: GitBranch, desc: "Temples and initiatives" },
    { href: "/admin/archive/prabhupada", label: "Śrīla Prabhupāda", icon: Crown, desc: "Links and resources" },
  ] },
  { key: "webfolio", icon: BookMarked, label: "WebFolio", desc: "The whole archive as one book", links: [
    { href: "/admin/webfolio", label: "Sections & order", icon: BookMarked, desc: "What the WebFolio contains, and in which order" },
    { href: "/admin/pages", label: "WebFolio pages", icon: ToggleRight, desc: "Your own pages, written like documents" },
  ] },
  { key: "website", icon: PanelsTopLeft, label: "Website", desc: "Menus, messages, calendar and pictures", links: [
    { href: "/admin/announcements", label: "Announcements", icon: Megaphone, desc: "A message shown to every visitor", more: "popup notice event news" },
    { href: "/admin/calendar", label: "Calendar", icon: CalendarDays, desc: "Festivals and fasting days", more: "ekadasi festival vaishnava" },
    { href: "/admin/menus", label: "Menus", icon: PanelsTopLeft, desc: "The top menus, Simple and Advanced", more: "navigation link" },
    { href: "/admin/media", label: "Pictures & files", icon: Images, desc: "Everything uploaded", more: "photo upload image" },
  ] },
  { key: "settings", icon: Settings, label: "Settings", desc: "People and site settings", links: [
    { href: "/admin/users", label: "People & roles", icon: Users, desc: "Who can edit the website", more: "password user admin editor" },
    { href: "/admin/settings", label: "Site settings", icon: Settings, desc: "Contact, temples in the footer, AI assistant", more: "gemini ai key email" },
    { href: "/admin/trash", label: "Recently deleted", icon: Trash2, desc: "Bring back what was deleted by mistake", more: "trash bin restore undo" },
  ] },
];
/** What the “Add” button offers, on every page. */
export const ADD: { label: string; hint: string; href: string; icon: LucideIcon }[] = [
  { label: "Article", hint: "Write, or bring in a Word file", href: "/admin/articles?new=1", icon: FileText },
  { label: "Audio lecture", hint: "From an MP3 link or a file", href: "/admin/audio?new=1", icon: Headphones },
  { label: "Kīrtana or bhajana", hint: "From an MP3 link or a file", href: "/admin/kirtans?new=1", icon: Music },
  { label: "Many recordings at once", hint: "Paste links, a folder or Excel", href: "/admin/audio?new=links", icon: Library },
  { label: "Video or playlist", hint: "Paste a YouTube link", href: "/admin/videos", icon: Clapperboard },
  { label: "Book", hint: "From PDF, EPUB or Word", href: "/admin/books/import", icon: BookOpen },
  { label: "Photo album", hint: "Photos with place, year and occasion", href: "/admin/archive/gallery?new=1", icon: Image },
  { label: "Announcement", hint: "A message to every visitor", href: "/admin/announcements?new=1", icon: Megaphone },
];
/** WebFolio’s own group is hidden together with the WebFolio. */
export const ADMIN_GROUPS = GROUPS.filter((g) => WEBFOLIO || g.key !== "webfolio");
export const groupOf = (path: string) => ADMIN_GROUPS.find((g) => g.links.some((l) => path === l.href || path.startsWith(l.href + "/")))?.key;
export { Lotus };
