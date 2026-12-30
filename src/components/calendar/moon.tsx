/** The moon of a tithi (0 to 29): the lit part is gold. */
export function Moon({ t, size = 14, className = "" }: { t: number; size?: number; className?: string }) {
  const p = (t + 1) / 30, q = p > 0.5 ? 1 - p : p; const rx = Math.abs(Math.cos(2 * Math.PI * q)) * 9;
  const full = t === 14, dark = t === 29;
  return (
    <svg viewBox="-10 -10 20 20" width={size} height={size} aria-hidden className={`shrink-0 ${className}`}>
      <circle r="9" fill={full ? "#eab354" : "#efe6d8"} stroke={dark ? "#b9a88f" : "#dccdb4"} strokeWidth="1" />
      {!full && !dark && <path transform={p > 0.5 ? "scale(-1 1)" : undefined} d={`M0-9A9 9 0 0 1 0 9A${rx.toFixed(2)} 9 0 0 ${q < 0.25 ? 0 : 1} 0-9z`} fill="#eab354" />}
    </svg>
  );
}
