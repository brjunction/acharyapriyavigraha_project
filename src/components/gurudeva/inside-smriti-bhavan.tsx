import Link from "next/link";
import { ArrowRight, Handshake, Library, Package } from "lucide-react";

const ROOMS = [
  ["/gurudeva/personal-belongings", "Personal belongings", "Things he used, and their stories", Package],
  ["/gurudeva/projects-in-his-relation", "Projects in his relation", "Work connected with him", Handshake],
  ["/gurudeva/taptajivanam-projects", "Taptajīvanam projects", "The archive and its services", Library],
] as const;

/** Everything related to Śrīla Gurudeva that has no place of its own in the menu is reached from Smṛti Bhavan. */
export function InsideSmritiBhavan() {
  return (
    <section className="bg-white"><div className="mx-auto max-w-[1180px] px-4 pb-20 sm:px-6">
      <h2 className="mb-5 text-[20px] text-ink">Also in Smṛti Bhavan</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {ROOMS.map(([href, title, text, I]) => (
          <Link key={href} href={href} className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-5 transition hover:border-line-strong hover:shadow-[0_14px_30px_-22px_rgba(0,0,0,0.35)]">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#eadcc0] bg-[#fbf7ef] text-saffron"><I size={18} /></span>
            <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium text-ink">{title}</span><span className="block text-[13px] leading-snug text-ink-2">{text}</span></span>
            <ArrowRight size={15} className="shrink-0 text-ink-3 transition group-hover:translate-x-1" />
          </Link>))}
      </div>
    </div></section>
  );
}
