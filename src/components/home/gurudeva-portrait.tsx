/* The home hero's portrait: Śrīla Gurudeva large in a golden circle. Around the photograph: an ivory edge, a gold rim
   with a light travelling along it, and two fine engraved rings that turn very slowly against each other. */

const C = 300;
const f = (n: number) => Math.round(n * 100) / 100;
const at = (i: number, n: number, r: number) => { const t = (i / n) * Math.PI * 2; return [f(C + Math.cos(t) * r), f(C + Math.sin(t) * r)] as const; };

export function GurudevaPortrait({ src, alt, focus = "50% 27%" }: { src: string; alt: string; focus?: string }) {
  return (
    <div className="gp relative aspect-square w-full">
      <span aria-hidden className="gp-aura pointer-events-none absolute -inset-[7%] rounded-full" />
      <svg viewBox="0 0 600 600" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <g className="gp-turn">
          <circle cx={C} cy={C} r="297" fill="none" stroke="#ffe2a6" strokeOpacity=".7" strokeWidth="1" />
          {Array.from({ length: 96 }, (_, i) => { const [x, y] = at(i, 96, 288); return <circle key={i} cx={x} cy={y} r={i % 8 ? 1.15 : 2.6} fill="#ffe9bd" fillOpacity={i % 8 ? 0.75 : 1} />; })}
        </g>
        <g className="gp-back" fill="none" stroke="#ffe2a6" strokeWidth="1">
          {/* a border of small scallops, like the hem of a temple cloth */}
          {Array.from({ length: 72 }, (_, i) => { const [a, b] = at(i, 72, 273); const [c, d] = at(i + 1, 72, 273); return <path key={i} d={`M${a},${b}A12.6,12.6 0 0 1 ${c},${d}`} strokeOpacity=".72" />; })}
          <circle cx={C} cy={C} r="272" strokeOpacity=".55" />
        </g>
      </svg>
      <span aria-hidden className="gp-rim absolute inset-[5.6%] rounded-full shadow-[0_34px_70px_-26px_rgba(50,8,2,.85)]" />
      <span aria-hidden className="gp-light absolute inset-[5.6%] rounded-full" />
      <div className="absolute inset-[7%] overflow-hidden rounded-full bg-[#fff6e4] p-[1.1%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={1280} height={1920} className="h-full w-full rounded-full object-cover" style={{ objectPosition: focus }} fetchPriority="high" />
      </div>
    </div>
  );
}
