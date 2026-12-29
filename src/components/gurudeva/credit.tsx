import { ExternalLink } from "lucide-react";
import { AS_CREDIT } from "@/lib/content/ananda-sambada";

/** Says openly where borrowed material comes from. */
export function Credit({ what, className = "" }: { what: string; className?: string }) {
  return (
    <p className={`rounded-xl bg-[#fbf7ef] px-5 py-4 text-[13px] leading-relaxed text-ink-2 ${className}`}>{what} taken with gratitude from <a href={AS_CREDIT.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-saffron underline-offset-2 hover:underline">{AS_CREDIT.label}<ExternalLink size={12} /></a> ({AS_CREDIT.host}), kept by disciples of Śrīla Gurudeva.</p>
  );
}
