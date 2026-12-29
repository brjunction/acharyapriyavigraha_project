import { useId, type SVGProps } from "react";

/** Śrī Gopāl Jiu, for the menu: His dark form with topknot, tilaka, large eyes and garland, in one colour. A little
    larger than the line icons beside it, so that His face can be seen. */
export function GopalJiu({ size = 24, strokeWidth: _s, className, ...p }: SVGProps<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string }) {
  const id = useId(); const s = Math.round(Number(size) * 1.36);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={s} height={s} viewBox="0 0 24 24" className={className} aria-hidden {...p}>
      <mask id={id}>
        <rect width="24" height="24" fill="#fff" />
        <g fill="none" stroke="#000" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11.05 5.6L12 8.5L12.95 5.6" strokeWidth=".8" /><path d="M10.5 11.9Q12 12.95 13.5 11.9" strokeWidth=".7" />
          <path d="M7.7 15.4C8.6 19.4 10.4 21 12 21S15.4 19.4 16.3 15.4" strokeWidth="1.1" />
        </g>
        <ellipse cx="9.75" cy="9.2" rx="1.45" ry="1.2" fill="#000" /><ellipse cx="14.25" cy="9.2" rx="1.45" ry="1.2" fill="#000" />
        <circle cx="9.9" cy="9.25" r=".62" fill="#fff" /><circle cx="14.1" cy="9.25" r=".62" fill="#fff" />
      </mask>
      <path fill="currentColor" mask={`url(#${id})`} d="M12 .7C13.6 .7 14.5 1.7 14.3 2.8C14.2 3.4 13.8 3.8 13.4 4.1C15.8 4.7 17 6.6 17 9C17 11.6 15.5 13.4 14 14.2V14.9C17.9 15.3 20.6 17.3 21 23H3C3.4 17.3 6.1 15.3 10 14.9V14.2C8.5 13.4 7 11.6 7 9C7 6.6 8.2 4.7 10.6 4.1C10.2 3.8 9.8 3.4 9.7 2.8C9.5 1.7 10.4 .7 12 .7Z" />
    </svg>
  );
}
