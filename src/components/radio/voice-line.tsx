"use client";
/* How far the recording has come. The part already heard moves like a voice while the radio plays, and rests when it is paused. */
import { useEffect, useRef } from "react";

export function VoiceLine({ share, playing }: { share: number; playing: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null); const st = useRef({ share, playing }); st.current = { share, playing };
  const wake = useRef<() => void>(() => {});
  useEffect(() => {
    const c = cv.current!, g = c.getContext("2d")!; const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, amp = 0, ph = 0, at = st.current.share, last = 0;
    const draw = (now: number) => {
      raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      const { share: s, playing: on } = st.current; const goal = on && !still ? 1 : 0;
      amp += (goal - amp) * Math.min(1, dt * 3.5); at += (s - at) * Math.min(1, dt * 5); ph += dt * 2.1;
      const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w) return;
      if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const m = h / 2, x1 = 5 + (w - 10) * Math.max(0, Math.min(1, at));
      g.lineCap = "round"; g.lineWidth = 2; g.strokeStyle = "rgba(251,239,225,.2)"; g.beginPath(); g.moveTo(Math.min(w - 2, x1 + 9), m); g.lineTo(w - 2, m); g.stroke();
      const wave = (x: number, k: number) => { const edge = Math.min(1, x / 26, (x1 - x) / 26); return m + amp * edge * (m - 4) * (0.42 + 0.58 * Math.abs(Math.sin(x * 0.0135 - ph * 0.55 + k))) * Math.sin(x * (0.115 + k * 0.012) - ph * (2.2 + k * 0.5) + k * 1.7); };
      const gr = g.createLinearGradient(0, 0, Math.max(1, x1), 0); gr.addColorStop(0, "#ffb377"); gr.addColorStop(1, "#ffe3c2");
      for (const [k, al, lw] of [[1, 0.35 * amp, 1.2], [0, 1, 2]] as const) { if (al < 0.02) continue; g.globalAlpha = al; g.lineWidth = lw; g.strokeStyle = gr; g.beginPath(); for (let x = 2; x <= x1; x += 2) g.lineTo(x, wave(x, k)); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = "#fff3e2"; g.beginPath(); g.arc(x1, m, 4.5, 0, 7); g.fill();
      if (goal || amp > 0.01 || Math.abs(s - at) > 0.0005) raf = requestAnimationFrame(draw);
    };
    wake.current = () => { if (!raf) { last = 0; raf = requestAnimationFrame(draw); } }; wake.current();
    const ro = new ResizeObserver(() => wake.current()); ro.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); wake.current = () => {}; };
  }, []);
  useEffect(() => { wake.current(); }, [share, playing]);
  return <canvas ref={cv} aria-hidden className="block h-7 w-full" />;
}
