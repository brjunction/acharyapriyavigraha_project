import { GopalJiu } from "@/components/gopal-icon";
import { LayoutGrid, UserRound, Clock, NotebookPen, HandHeart, Mail, Image as ImageIcon, Crown, GitBranch, IdCard, Landmark, Building2, CalendarHeart } from "lucide-react";

/** Every part of Śrīla Gurudeva’s section, in the order of the menu. His belongings and places are inside Smṛti Bhavan. */
export const GURUDEVA_TABS = [
  ["/gurudeva", "Overview", LayoutGrid], ["/gurudeva/who-is-srila-gurudeva", "Who is Śrīla Gurudeva", UserRound], ["/gurudeva/radha-gopal-jiu", "His Beloved Deity", GopalJiu],
  ["/gurudeva/diaries", "His Diary", NotebookPen], ["/gurudeva/timeline", "Life Timeline", Clock], ["/gurudeva/pastimes-and-glorifications", "Pastimes & Glorifications", HandHeart], ["/gurudeva/on-this-day", "On this day", CalendarHeart],
  ["/gurudeva/gallery", "Gallery", ImageIcon], ["/gurudeva/smriti-bhavan", "Smṛti Bhavan", Building2],
  ["/gurudeva/guru-parampara", "Guru Paramparā", GitBranch], ["/gurudeva/srila-prabhupada", "Śrīla Prabhupāda", Crown], ["/gurudeva/disciples", "Disciples", IdCard], ["/gurudeva/letters", "Letters", Mail],
  ["/gurudeva/projects", "Projects", Landmark],
] as const;
/** Pages reached from inside another part: which part they belong to. */
export const PART_OF: Record<string, string> = {
  "/gurudeva/memories": "/gurudeva/pastimes-and-glorifications", "/gurudeva/glorifications": "/gurudeva/pastimes-and-glorifications", "/gurudeva/pastimes": "/gurudeva/pastimes-and-glorifications", "/gurudeva/vyasa-puja": "/gurudeva/pastimes-and-glorifications",
  "/gurudeva/personal-belongings": "/gurudeva/smriti-bhavan", "/gurudeva/projects-in-his-relation": "/gurudeva/smriti-bhavan", "/gurudeva/taptajivanam-projects": "/gurudeva/smriti-bhavan",
  "/gurudeva/temples": "/gurudeva/projects", ...Object.fromEntries(["iskcon-bhubaneswar", "iskcon-gadei-giri", "iskcon-pattamundai", "iskcon-vrajapali", "iskcon-jantaribol", "iskcon-jagatsinghpur", "atala-goshala"].map((x) => [`/gurudeva/${x}`, "/gurudeva/projects"])),
};
