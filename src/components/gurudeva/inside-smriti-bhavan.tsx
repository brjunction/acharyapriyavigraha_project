import Link from "next/link";
import { ArrowRight, Handshake, Library, MapPin, Package } from "lucide-react";

const ROOMS = [
  ["/gurudeva/personal-belongings", "Personal belongings", "Things he used, and their stories", Package],
  ["/gurudeva/places-of-remembrance", "Places of remembrance", "Where he was born, lived, preached and left this world", MapPin],
  ["/gurudeva/projects-in-his-relation", "Projects in his relation", "Work connected with him", Handshake],
  ["/gurudeva/taptajivanam-projects", "Taptajīvanam projects", "The archive and its services", Library],
] as const;

/** Everything related to Śrīla Gurudeva that has no place of its own in the menu is reached from Smṛti Bhavan. */
export function InsideSmritiBhavan() {
  return (
    <section className="bg-white"><div className="mx-auto max-w-[1180px] px-4 pb-20 sm:px-6">
      <h2 className="mb-5 text-[25px] text-ink">Inside Smṛti Bhavan</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {ROOMS.map(([href, title, text, I]) => (
          <Link key={href} href={href} className="group flex items-center gap-4 rounded-2xl border border-[#eadcc0] bg-[#fbf6ec] px-5 py-5 transition hover:border-[#d9b98a]">
            <I size={24} strokeWidth={1.6} className="shrink-0 text-saffron" />
            <span className="min-w-0 flex-1"><span className="block text-[21px] font-bold leading-snug text-saffron">{title}</span><span className="block text-[17px] leading-snug text-ink-2">{text}</span></span>
            <ArrowRight size={19} className="shrink-0 text-saffron transition group-hover:translate-x-1" />
          </Link>))}
      </div>
    </div></section>
  );
}
