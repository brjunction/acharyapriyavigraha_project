"use client";
/* Marks a part of a page once it has come into view (data-seen), so that it can arrive quietly. Without scripts, or with
   reduced motion, everything simply stands there: the styles only hide what carries data-seen="0". */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export function Seen({ children, className, style, id, at = 0.15 }: { children: ReactNode; className?: string; style?: CSSProperties; id?: string; at?: number }) {
  const ref = useRef<HTMLDivElement>(null); const [seen, setSeen] = useState<"0" | "1" | undefined>(undefined);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight) { setSeen("1"); return; } // already on the screen: no movement
    setSeen("0");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen("1"); io.disconnect(); } }, { threshold: at });
    io.observe(el); return () => io.disconnect();
  }, [at]);
  return <div ref={ref} id={id} data-seen={seen} className={className} style={style}>{children}</div>;
}
