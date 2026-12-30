"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

/** The tabs between the kinds. On a phone the open one is brought into view. */
export function Tabs({ tabs, at, className, focus }: { tabs: { href: string; label: string; n?: number }[]; at: string; className: string; focus: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = box.current, a = b?.querySelector<HTMLElement>("[aria-current]"); if (b && a) b.scrollLeft = a.offsetLeft - b.offsetLeft - (b.clientWidth - a.offsetWidth) / 2; }, [at]);
  return <div ref={box} className={className}>{tabs.map((t) => <Link key={t.href} href={t.href} aria-current={t.href === at ? "page" : undefined} className={focus}>{t.label}{t.n ? <small>{t.n.toLocaleString()}</small> : null}</Link>)}</div>;
}
