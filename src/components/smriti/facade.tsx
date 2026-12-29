/* The front of Smṛti Bhavan, drawn in the manner of an Odishan temple: a curved śikhara behind, a stepped hall roof
   before it, an open colonnade on both sides, steps and lamps. Light falls from the upper left, so every pillar and
   tier is shaded round. Four layers move a little against each other (see .sb-l in globals.css). */
const f = (n: number) => Math.round(n * 10) / 10;
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
/** An opening with a soft point: cx centre, b floor, w width, h height. */
const arch = (cx: number, b: number, w: number, h: number) => { const x = w / 2, s = b - h + x * 1.02, t = b - h; return `M${f(cx - x)},${b}V${f(s)}C${f(cx - x)},${f(s - x * 0.62)} ${f(cx - x * 0.42)},${f(t + x * 0.2)} ${cx},${t}C${f(cx + x * 0.42)},${f(t + x * 0.2)} ${f(cx + x)},${f(s - x * 0.62)} ${f(cx + x)},${f(s)}V${b}Z`; };

function Kalasha({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-17,0C-17,-9 17,-9 17,0Z" fill="url(#sb-stone-d)" /><path d="M-20,-7a20,7 0 0 1 40,0a20,7 0 0 1 -40,0Z" fill="url(#sb-tier)" /><path d="M-6,-13C-15,-19 -13,-33 -3,-35L-2,-42H2L3,-35C13,-33 15,-19 6,-13Z" fill="url(#sb-gold)" /><path d="M0,-56C4,-50 4,-46 0,-42C-4,-46 -4,-50 0,-56Z" fill="url(#sb-gold)" /></g>;
}
function Pillar({ x, y0, y1, w }: { x: number; y0: number; y1: number; w: number }) {
  const r = w / 2; return <g><rect x={x - r} y={y0} width={w} height={y1 - y0} fill="url(#sb-round)" /><path d={`M${x - r * 1.7},${y0 - 3}H${x + r * 1.7}L${x + r * 1.05},${y0 + 11}H${x - r * 1.05}Z`} fill="url(#sb-tier)" /><rect x={x - r * 1.25} y={y0 + 15} width={w * 1.25} height="3.4" fill="#fff0d2" opacity=".55" /><path d={`M${x - r * 1.15},${y1 - 14}H${x + r * 1.15}L${x + r * 1.7},${y1}H${x - r * 1.7}Z`} fill="url(#sb-tier)" /></g>;
}
/** A roof of receding tiers, each with its lit edge and the shadow below it. */
function Tiers({ cx, y, w, n, step, shrink }: { cx: number; y: number; w: number; n: number; step: number; shrink: number }) {
  return <g>{seq(n).map((i) => { const W = w - i * shrink, Y = y - i * step; return <g key={i}><rect x={cx - W / 2 + 10} y={Y - step + 1} width={W - 20} height={step} fill="url(#sb-stone-d)" /><path d={`M${cx - W / 2},${Y - 1}L${cx - W / 2 + 7},${Y - step * 0.56}H${cx + W / 2 - 7}L${cx + W / 2},${Y - 1}Z`} fill="url(#sb-tier)" /><rect x={cx - W / 2} y={Y - 2.4} width={W} height="2.4" fill="#7b3f14" opacity=".55" /><path d={`M${cx - W / 2 + 7},${Y - step * 0.56}H${cx + W / 2 - 7}`} stroke="#fff1d3" strokeOpacity=".7" strokeWidth="1.1" /></g>; })}</g>;
}
function Lamp({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx="0" cy="2" rx="30" ry="5" fill="#5a2a0c" opacity=".25" /><path d="M-20,0L-13,-9H13L20,0Z" fill="url(#sb-tier)" /><rect x="-7" y="-92" width="14" height="84" fill="url(#sb-round)" />{seq(4).map((i) => <path key={i} d={`M${-17 + i * 1.6},${-28 - i * 18}H${17 - i * 1.6}L9,${-23 - i * 18}H-9Z`} fill="url(#sb-tier)" />)}<path d="M-15,-94H15C12,-86 -12,-86 -15,-94Z" fill="url(#sb-gold)" /><circle className="sb-glow" cx="0" cy="-104" r="34" fill="url(#sb-halo)" /><path className="sb-flame" d="M0,-120C6,-110 7,-104 5,-99C3,-94 -3,-94 -5,-99C-7,-104 -5,-111 0,-120Z" fill="#fff2bd" /></g>;
}

/** The curved tower: its ribs follow the outline, drawn from the middle outwards. */
function Shikhara() {
  const top = 118, base = 372, H = base - top; const half = (t: number) => 42 + 70 * Math.pow(t, 0.52) ; // t: 0 top, 1 base
  const side = (k: number) => seq(15).map((i) => { const t = i / 14; return `${f(720 + k * half(t))},${f(top + H * t)}`; });
  const band = (a: number, b: number) => `M${side(a).join("L")}L${side(b).reverse().join("L")}Z`;
  const ribs: [number, number, string][] = [[-1, -0.66, "url(#sb-r1)"], [-0.66, -0.3, "url(#sb-r2)"], [-0.3, 0.3, "url(#sb-r3)"], [0.3, 0.66, "url(#sb-r2b)"], [0.66, 1, "url(#sb-r1b)"]];
  return <g>
    {ribs.map(([a, b, c], i) => <path key={i} d={band(a, b)} fill={c} />)}
    {seq(17).map((i) => { const t = (i + 0.6) / 17.6, y = top + H * t, w = half(t); return <path key={i} d={`M${f(720 - w)},${f(y)}Q720,${f(y + 7)} ${f(720 + w)},${f(y)}`} fill="none" stroke={i % 3 ? "#8a4a18" : "#6d350e"} strokeOpacity={i % 3 ? 0.24 : 0.42} strokeWidth={i % 3 ? 1.2 : 2.2} />; })}
    {[-0.66, -0.3, 0.3, 0.66].map((k) => <polyline key={k} points={side(k).join(" ")} fill="none" stroke="#6d350e" strokeOpacity=".38" strokeWidth="1.6" />)}
    <rect x="684" y={top - 13} width="72" height="14" fill="url(#sb-round)" />
    <g>{seq(13).map((i) => { const a = -62 + i * 10.33, w = 10.4; return <path key={i} d={`M${720 + a},${top - 27}q${w / 2},-15 ${w},0q${-w / 2},17 ${-w},0Z`} fill="url(#sb-tier)" stroke="#8a4a18" strokeOpacity=".35" strokeWidth=".8" />; })}<path d={`M656,${top - 27}C664,${top - 46} 776,${top - 46} 784,${top - 27}Z`} fill="url(#sb-tier)" /></g>
    <Kalasha x={720} y={top - 40} s={0.95} />
    <path d={`M720,${top - 92}V${top - 118}`} stroke="#7b3f14" strokeWidth="2" /><path className="sb-flag" d={`M720,${top - 118}C736,${top - 124} 748,${top - 110} 764,${top - 113}C752,${top - 106} 738,${top - 98} 720,${top - 101}Z`} fill="#a3281e" />
  </g>;
}

export function Facade({ portrait }: { portrait: string }) {
  const wing = (dir: 1 | -1) => { const X = (n: number) => 720 + dir * n; const bays = seq(6).map((i) => 232 + i * 82);
    return <g>
      <rect x={Math.min(X(188), X(690))} y="384" width="502" height="146" fill="url(#sb-wall)" />
      {bays.map((b) => <g key={b}><path d={arch(X(b), 530, 58, 118)} fill="url(#sb-dark)" /><path d={arch(X(b), 530, 58, 118)} fill="none" stroke="#fff0d2" strokeOpacity=".5" strokeWidth="1.6" /><ellipse cx={X(b)} cy="524" rx="24" ry="9" fill="#ffc978" opacity=".5" /></g>)}
      {[190, ...bays.map((b) => b + 41)].map((b) => <Pillar key={b} x={X(b)} y0={398} y1={530} w={15} />)}
      <path d={`M${X(184)},384H${X(706)}L${X(698)},366H${X(184)}Z`} fill="url(#sb-tier)" /><rect x={Math.min(X(184), X(706))} y="384" width="522" height="5" fill="#6d350e" opacity=".45" />
      {seq(17).map((i) => <path key={i} d={arch(X(202 + i * 29.5), 366, 18, 19)} fill="url(#sb-tier)" stroke="#8a4a18" strokeOpacity=".3" strokeWidth=".8" />)}
      <Tiers cx={X(642)} y={366} w={132} n={5} step={15} shrink={20} /><Kalasha x={X(642)} y={293} s={0.62} />
    </g>; };
  return (
    <svg viewBox="0 0 1440 640" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label="The front of Smṛti Bhavan, with a portrait of Śrīla Gurudeva in its doorway">
      <defs>
        <linearGradient id="sb-round"><stop offset="0" stopColor="#b87437" /><stop offset=".28" stopColor="#ffe8c2" /><stop offset=".55" stopColor="#e6b273" /><stop offset="1" stopColor="#8f4c1a" /></linearGradient>
        <linearGradient id="sb-tier" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stopColor="#ffedcb" /><stop offset=".45" stopColor="#e9b878" /><stop offset="1" stopColor="#b26a2c" /></linearGradient>
        <linearGradient id="sb-stone-d" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stopColor="#d39a59" /><stop offset="1" stopColor="#8a4717" /></linearGradient>
        <linearGradient id="sb-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d59a57" /><stop offset="1" stopColor="#b87233" /></linearGradient>
        <linearGradient id="sb-hall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e2ad6c" /><stop offset=".3" stopColor="#f7d5a0" /><stop offset="1" stopColor="#bf7a3a" /></linearGradient>
        <linearGradient id="sb-r1"><stop offset="0" stopColor="#c98a4a" /><stop offset="1" stopColor="#f0c78e" /></linearGradient><linearGradient id="sb-r2"><stop offset="0" stopColor="#e4b071" /><stop offset="1" stopColor="#fbdcab" /></linearGradient>
        <linearGradient id="sb-r3"><stop offset="0" stopColor="#ffe8c2" /><stop offset="1" stopColor="#dfa765" /></linearGradient><linearGradient id="sb-r2b"><stop offset="0" stopColor="#dba263" /><stop offset="1" stopColor="#b06a2c" /></linearGradient><linearGradient id="sb-r1b"><stop offset="0" stopColor="#b9743a" /><stop offset="1" stopColor="#7f4015" /></linearGradient>
        <linearGradient id="sb-gold"><stop offset="0" stopColor="#c0801f" /><stop offset=".35" stopColor="#fff0b8" /><stop offset="1" stopColor="#a4630f" /></linearGradient>
        <linearGradient id="sb-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3c1808" /><stop offset=".7" stopColor="#7a3a12" /><stop offset="1" stopColor="#c67a30" /></linearGradient>
        <radialGradient id="sb-halo"><stop offset="0" stopColor="#ffe08a" stopOpacity=".95" /><stop offset="1" stopColor="#ffc460" stopOpacity="0" /></radialGradient>
        <radialGradient id="sb-sun"><stop offset="0" stopColor="#fffbe9" stopOpacity=".95" /><stop offset=".45" stopColor="#ffe7ae" stopOpacity=".55" /><stop offset="1" stopColor="#ffd88f" stopOpacity="0" /></radialGradient>
        <linearGradient id="sb-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c58a4c" /><stop offset="1" stopColor="#8f4f1f" /></linearGradient>
        <filter id="sb-far" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="5" /></filter><filter id="sb-soft" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="9" /></filter>
        <clipPath id="sb-door"><path d={arch(720, 522, 148, 196)} /></clipPath>
      </defs>
      <circle className="sb-l" style={{ ["--k" as string]: 4 }} cx="720" cy="230" r="430" fill="url(#sb-sun)" />
      <g className="sb-l" style={{ ["--k" as string]: 7 }} filter="url(#sb-far)" fill="#b98a4c" opacity=".5">{[[60, 430, 130, 92], [220, 452, 120, 70], [350, 438, 90, 74], [1090, 440, 100, 74], [1230, 452, 120, 70], [1390, 428, 130, 94]].map(([x, y, a, b]) => <ellipse key={x} cx={x} cy={y} rx={a} ry={b} />)}</g>
      <g className="sb-l" style={{ ["--k" as string]: 10 }}><Shikhara /></g>
      <g className="sb-l" style={{ ["--k" as string]: 15 }}>
        {wing(-1)}{wing(1)}
        {/* the hall before the tower */}
        <rect x="540" y="296" width="360" height="234" fill="url(#sb-hall)" />
        <Tiers cx={720} y={306} w={408} n={6} step={17} shrink={46} /><Kalasha x={720} y={206} s={0.8} />
        <rect x="528" y="304" width="384" height="12" fill="url(#sb-tier)" /><rect x="534" y="316" width="372" height="5" fill="#6d350e" opacity=".42" />
        {seq(23).map((i) => <circle key={i} cx={f(546 + i * 15.8)} cy="330" r="3.2" fill="#fff0d2" opacity=".6" />)}
        {/* side windows */}
        {[-1, 1].map((d) => <g key={d}><path d={arch(720 + d * 133, 476, 40, 96)} fill="url(#sb-dark)" /><path d={arch(720 + d * 133, 476, 40, 96)} fill="none" stroke="#fff0d2" strokeOpacity=".6" strokeWidth="2" />{seq(3).map((i) => <path key={i} d={`M${720 + d * 133 - 10 + i * 10},476V400`} stroke="#d69b56" strokeWidth="2.2" strokeOpacity=".75" />)}<rect x={720 + d * 133 - 27} y="476" width="54" height="7" fill="url(#sb-tier)" /></g>)}
        {/* the doorway, with his portrait */}
        <path d={arch(720, 530, 196, 226)} fill="url(#sb-tier)" /><path d={arch(720, 530, 176, 214)} fill="url(#sb-stone-d)" /><path d={arch(720, 530, 164, 206)} fill="url(#sb-gold)" /><path d={arch(720, 526, 154, 200)} fill="#3c1808" />
        <g clipPath="url(#sb-door)"><image href={portrait} x="640" y="312" width="160" height="240" preserveAspectRatio="xMidYMin slice" /><rect x="640" y="312" width="160" height="26" fill="#2a0f04" opacity=".22" /></g>
        <Pillar x={602} y0={334} y1={530} w={19} /><Pillar x={838} y0={334} y1={530} w={19} /><Pillar x={548} y0={330} y1={530} w={21} /><Pillar x={892} y0={330} y1={530} w={21} />
        {/* plinth and steps */}
        <rect x="0" y="530" width="1440" height="16" fill="url(#sb-tier)" /><rect x="0" y="546" width="1440" height="22" fill="url(#sb-stone-d)" />
      </g>
      <g className="sb-l" style={{ ["--k" as string]: 22 }}>
        <rect x="-40" y="566" width="1520" height="110" fill="url(#sb-ground)" />
        <ellipse cx="720" cy="600" rx="420" ry="34" fill="#ffdf9f" opacity=".5" filter="url(#sb-soft)" />
        {seq(6).map((i) => <g key={i}><rect x={584 - i * 15} y={530 + i * 12} width={272 + i * 30} height="6" fill="#ffe6bd" /><rect x={584 - i * 15} y={536 + i * 12} width={272 + i * 30} height="7" fill="#b06a2c" /></g>)}
        <Lamp x={478} y={604} s={1.05} /><Lamp x={962} y={604} s={1.05} /><Lamp x={236} y={598} s={0.86} /><Lamp x={1204} y={598} s={0.86} />
      </g>
    </svg>
  );
}
