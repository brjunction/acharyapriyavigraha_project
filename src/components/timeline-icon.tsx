import type { SVGProps } from "react";

/** A life laid out by years: a line with three moments on it, drawn like the other menu icons. */
export function TimelineIcon({ size = 24, strokeWidth = 1.6, className, ...p }: SVGProps<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden {...p}>
      <path d="M6 2v1.500M6 7.500v2.500M6 14v2.500M6 20.500V22" />
      <circle cx="6" cy="5.500" r="2" /><circle cx="6" cy="12" r="2" fill="currentColor" /><circle cx="6" cy="18.500" r="2" />
      <path d="M11.500 5.500H20M11.500 12H20M11.500 18.500h5.500" />
    </svg>
  );
}
