/** A fine line drawing that stands in a niche until the photograph of the article is added in the Studio. */
const D: [RegExp, React.ReactNode][] = [
  [/japa|bead bag/, <><path d="M32 12c13 0 20 9 20 19S44 49 34 49" strokeDasharray=".1 4.4" strokeWidth="3.6" /><path d="M32 12c-13 0-20 9-20 19s8 18 18 18" strokeDasharray=".1 4.4" strokeWidth="3.6" /><circle cx="32" cy="50" r="2.6" /><path d="M32 53v6M30 60l2-6 2 6" /></>],
  [/neck|kan.?t.?hi|ka.*t.*h/, <><path d="M13 14c1 20 9 30 19 30s18-10 19-30" strokeDasharray=".1 4" strokeWidth="3.4" /><path d="M18 13c1 15 6 23 14 23s13-8 14-23" strokeDasharray=".1 4" strokeWidth="3" /></>],
  [/trida|staff/, <><path d="M32 60V14M29.4 60V16M34.6 60V16" /><path d="M27 18h10M27 24h10M27 40h10" /><path d="M29 14c-2-5 1-8 3-9 2 1 5 4 3 9" /><path d="M37 20c7 1 10 6 9 14-4-1-7-3-9-7" /></>],
  [/karat/, <><ellipse cx="21" cy="30" rx="12" ry="5" transform="rotate(-24 21 30)" /><path d="M14 26c1-6 7-9 11-6" /><ellipse cx="43" cy="38" rx="12" ry="5" transform="rotate(-24 43 38)" /><path d="M36 34c1-6 7-9 11-6" /><path d="M19 20c2-10 14-10 17 0 1 3 3 6 5 7" /></>],
  [/cloth|dhoti/, <><path d="M12 22c8-4 32-4 40 0v24c-8 4-32 4-40 0z" /><path d="M12 30c8 4 32 4 40 0M12 38c8 4 32 4 40 0" /><path d="M24 19v30M27 19v31" /></>],
  [/cad|shawl|chad/, <><path d="M10 18h44v26H10z" /><path d="M10 23h44M10 39h44" /><path d="M13 44v5M18 44v5M23 44v5M28 44v5M33 44v5M38 44v5M43 44v5M48 44v5" /></>],
  [/diary|notebook/, <><path d="M16 12h30a3 3 0 0 1 3 3v36a3 3 0 0 1-3 3H16z" /><path d="M22 12v42" /><path d="M29 24h13M29 30h13M29 36h9" /><path d="M13 18h6M13 27h6M13 36h6M13 45h6" /></>],
  [/^pen$|pen /, <><path d="M14 50l4-12L44 12l8 8-26 26z" /><path d="M38 18l8 8M18 38l8 8M14 50l8-3" /></>],
  [/bhagavat|book/, <><path d="M32 18c-6-5-14-5-22-4v32c8-1 16-1 22 4 6-5 14-5 22-4V14c-8-1-16-1-22 4z" /><path d="M32 18v32M16 22c4 0 8 0 11 2M16 29c4 0 8 0 11 2M37 24c3-2 7-2 11-2M37 31c3-2 7-2 11-2" /></>],
  [/manuscript|translation/, <><path d="M12 22h40v7H12zM12 32h40v7H12zM12 42h40v7H12z" /><circle cx="24" cy="25.5" r="1" /><circle cx="24" cy="35.5" r="1" /><circle cx="24" cy="45.5" r="1" /><path d="M40 16v36" /></>],
  [/spectac|glass/, <><rect x="9" y="25" width="19" height="16" rx="6" /><rect x="36" y="25" width="19" height="16" rx="6" /><path d="M28 31c2-2 6-2 8 0M9 30l-3-4M55 30l3-4" /></>],
  [/asana|seat/, <><path d="M10 42h44v8a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" /><path d="M10 47h44" /><path d="M15 42V25c0-5 7-10 17-13 10 3 17 8 17 13v17" /><path d="M21 42V28c0-4 5-7 11-9 6 2 11 5 11 9v14" /></>],
];
const fold = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function Relic({ title, className = "" }: { title: string; className?: string }) {
  const t = fold(title); const d = D.find(([r]) => r.test(t))?.[1] || <><path d="M20 26h24l4 24H16z" /><path d="M24 26c0-12 16-12 16 0" /></>;
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>{d}</svg>;
}
