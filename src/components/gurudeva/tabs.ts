import { LayoutGrid, UserRound, Sparkles, Clock, NotebookPen, HandHeart, Mail, Image as ImageIcon, Crown, GitBranch, IdCard, Landmark, Building2, CalendarHeart } from "lucide-react";

/** Every part of Śrīla Gurudeva’s section, in the order of the menu. His belongings and places are inside Smṛti Bhavan. */
export const GURUDEVA_TABS = [
  ["/gurudeva", "Overview", LayoutGrid], ["/gurudeva/who-is-srila-gurudeva", "Who is Śrīla Gurudeva", UserRound], ["/gurudeva/radha-gopal-jiu", "His Beloved Deity", Sparkles],
  ["/gurudeva/diaries", "His Diary", NotebookPen], ["/gurudeva/timeline", "Life Timeline", Clock], ["/gurudeva/pastimes-and-glorifications", "Pastimes & Glorifications", HandHeart], ["/gurudeva/on-this-day", "On this day", CalendarHeart],
  ["/gurudeva/gallery", "Gallery", ImageIcon], ["/gurudeva/smriti-bhavan", "Smṛti Bhavan", Building2],
  ["/gurudeva/guru-parampara", "Guru Paramparā", GitBranch], ["/gurudeva/srila-prabhupada", "Śrīla Prabhupāda", Crown], ["/gurudeva/disciples", "Disciples", IdCard], ["/gurudeva/letters", "Letters", Mail],
  ["/gurudeva/his-places", "Projects", Landmark],
] as const;
/** Pages reached from inside another part: which part they belong to. */
export const PART_OF: Record<string, string> = {
  "/gurudeva/memories": "/gurudeva/pastimes-and-glorifications", "/gurudeva/glorifications": "/gurudeva/pastimes-and-glorifications",
  "/gurudeva/personal-belongings": "/gurudeva/smriti-bhavan", "/gurudeva/places-of-remembrance": "/gurudeva/smriti-bhavan", "/gurudeva/projects-in-his-relation": "/gurudeva/smriti-bhavan", "/gurudeva/taptajivanam-projects": "/gurudeva/smriti-bhavan",
  "/gurudeva/iskcon-bhubaneswar": "/gurudeva/his-places", "/gurudeva/temples": "/gurudeva/his-places",
};
