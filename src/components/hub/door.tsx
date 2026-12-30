import Link from "next/link";
import { ArrowRight, ChevronRight, type LucideIcon } from "lucide-react";
import s from "./hub.module.css";

/** One page of a section, shown by a picture (or a small drawing) with its name under it, so nothing is ever written over a face. */
export function Door({ href, name, desc, count, ratio = "aspect-[4/3]", className = "", tone, children }: { href: string; name: string; desc?: string; count?: string; ratio?: string; className?: string; tone?: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={`${s.door} ${className}`}>
      <span className={`${s.pic} ${ratio}`} style={tone ? { background: tone } : undefined}>{children}</span>
      <span className={s.name}><span className="min-w-0">{name}</span><ArrowRight size={15} />{count && <span className={s.count}>{count}</span>}</span>
      {desc && <span className={s.desc}>{desc}</span>}
    </Link>
  );
}
/** A photograph that fills its door. `at` is the point that must stay in view: his face, always whole. */
export function Shot({ src, at = "50% 30%", alt = "", eager }: { src: string; at?: string; alt?: string; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" style={{ objectPosition: at }} />;
}
export function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className={s.group}><div className={s.head}><h2>{title}</h2></div>{children}</section>;
}
/** Smaller pages as a ruled list. */
export function Rows({ items, className = "" }: { items: { href: string; label: string; desc?: string; icon: LucideIcon }[]; className?: string }) {
  return <div className={`${s.list} ${className}`}>{items.map(({ href, label, desc, icon: I }) => <Link key={href} href={href} className={s.row}><I size={18} strokeWidth={1.6} /><span className="!m-0"><b>{label}</b>{desc && <span>{desc}</span>}</span><ChevronRight size={16} /></Link>)}</div>;
}
export { s as hub };
