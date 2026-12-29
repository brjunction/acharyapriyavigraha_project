import type { SVGProps } from "react";

/** Śrī Gopāl Jiu, for the menu: His flute and peacock feather, in the line of the icons beside it.
    A little larger than them, so that the holes of the flute stay clear. */
export function GopalJiu({ size = 24, strokeWidth: _s, className, ...p }: SVGProps<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string }) {
  const s = Math.round(Number(size) * 1.36);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden {...p}>
        <g transform="translate(.9 .3) scale(.93)">
        <g transform="rotate(-38 12 14)">
        <path d="M1 14.9h22v2.900H1zM4 14.9v2.900M20 14.9v2.9" strokeWidth="1.35"/>
        <path d="M8.2 16.350h.01M10.9 16.350h.01M13.6 16.350h.01M16.3 16.350h.01" strokeWidth="1.5"/></g>
        <g transform="translate(-.2 .2) rotate(-38 7.5 6)">
        <path d="M7.5 .6c2.6 1.8 3.7 3.8 3.2 5.9-.35 1.7-1.6 2.7-3.2 3.3-1.6-.6-2.850-1.6-3.2-3.300C3.8 4.4 4.9 2.4 7.5 .6Z" strokeWidth="1.35"/><circle cx="7.5" cy="5.9" r="1.250" fill="currentColor" stroke="none"/>
        <path d="M7.5 9.800v3.6" strokeWidth="1.35"/></g></g>
    </svg>
  );
}
