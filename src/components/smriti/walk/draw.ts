/** The written panels on the walls, drawn once on a canvas. The same words stand in the 2D view as text. */
import type { Hung } from "../model";
const F = "Inter, system-ui, sans-serif", INK = "#331a0c", SOFT = "#8a5a34", PALE = "#ffe7c6", GOLD = "#e2b681";

export function drawPanel(h: Hung, ppm: number): HTMLCanvasElement {
  const { thing: t, slot: s } = h, c = document.createElement("canvas"); c.width = Math.round(s.w * ppm); c.height = Math.round(s.h * ppm); const g = c.getContext("2d")!; g.scale(ppm, ppm); // from here on, metres
  const dark = t.kind === "names" || t.kind === "shelf" || t.kind === "talks"; const bg = g.createLinearGradient(0, 0, 0, s.h); if (dark) { bg.addColorStop(0, "#5b2810"); bg.addColorStop(1, "#451b08"); } else { bg.addColorStop(0, "#fffaf0"); bg.addColorStop(1, "#f4e6cf"); } g.fillStyle = bg; g.fillRect(0, 0, s.w, s.h);
  const ink = dark ? PALE : INK, soft = dark ? GOLD : SOFT; g.textBaseline = "alphabetic";
  const font = (size: number, w = 400) => { g.font = `${w} ${size}px ${F}`; };
  /** Writes lines within a width and returns the next baseline. */
  const text = (str: string, x: number, y: number, w: number, size: number, lead: number, color: string, weight = 400, max = 99) => { font(size, weight); g.fillStyle = color; const words = str.split(/\s+/); let line = "", n = 0; for (let i = 0; i < words.length; i++) { const next = line ? `${line} ${words[i]}` : words[i]; if (g.measureText(next).width > w && line) { if (++n >= max) { while (g.measureText(line + "…").width > w) line = line.slice(0, -1); g.fillText(line.trimEnd() + "…", x, y); return y + lead; } g.fillText(line, x, y); y += lead; line = words[i]; } else line = next; } g.fillText(line, x, y); return y + lead; };
  const cut = (str: string, w: number) => { if (g.measureText(str).width <= w) return str; while (str && g.measureText(str + "…").width > w) str = str.slice(0, -1); return str.trimEnd() + "…"; };
  const m = Math.min(0.17, s.w * 0.1);
  if (t.kind === "letter") { let y = m + 0.1; y = text(t.sub || "", m, y, s.w - 2 * m, 0.072, 0.15, soft); for (const p of t.paras || []) { if (y > s.h - m) break; y = text(p, m, y, s.w - 2 * m, 0.077, 0.118, ink) + 0.05; } const f = g.createLinearGradient(0, s.h - 0.5, 0, s.h); f.addColorStop(0, "rgba(244,230,207,0)"); f.addColorStop(0.8, "#f4e6cf"); g.fillStyle = f; g.fillRect(0, s.h - 0.5, s.w, 0.5); }
  else if (t.kind === "memory") { text(t.text || "", m, m + 0.11, s.w - 2 * m, 0.107, 0.162, ink, 400, 9); text(t.title, m, s.h - m - 0.12, s.w - 2 * m, 0.102, 0.13, ink, 600, 1); text(t.sub || "", m, s.h - m + 0.02, s.w - 2 * m, 0.08, 0.1, soft, 400, 1); }
  // every name is on the board; a long one is written a little smaller rather than cut
  else if (t.kind === "names") { const N = t.names!, cols = 4, gap = 0.07, w = (s.w - 2 * m - gap * (cols - 1)) / cols, rows = Math.ceil(N.length / cols), top = m + 0.56, lead = (s.h - top - m * 0.8) / Math.max(24, rows), size = Math.min(0.092, lead * 0.74); g.strokeStyle = GOLD; g.lineWidth = 0.008; g.strokeRect(0.06, 0.06, s.w - 0.12, s.h - 0.12); text(t.title, m, m + 0.17, 4, 0.17, 0.2, ink, 600); text(`${N.length} names`, m, m + 0.32, 4, 0.085, 0.1, soft); N.forEach((x, i) => { font(size); g.font = `400 ${Math.max(size * 0.74, Math.min(size, (size * w) / g.measureText(x).width))}px ${F}`; g.fillStyle = PALE; g.fillText(cut(x, w), m + Math.floor(i / rows) * (w + gap), top + (i % rows) * lead); }); }
  else if (t.kind === "talks") { text(t.title, m, m + 0.16, s.w - 2 * m, 0.16, 0.2, ink, 600, 1); const top = m + 0.36, lead = (s.h - top - m * 0.6) / Math.max(1, t.rows!.length); t.rows!.forEach((r, i) => { const y = top + i * lead; g.fillStyle = "rgba(255,214,160,.22)"; g.fillRect(m, y, s.w - 2 * m, 0.006); g.fillStyle = "#f0c88a"; g.beginPath(); g.arc(m + 0.12, y + lead / 2, 0.115, 0, 7); g.fill(); g.fillStyle = "#451b08"; g.beginPath(); g.moveTo(m + 0.085, y + lead / 2 - 0.055); g.lineTo(m + 0.175, y + lead / 2); g.lineTo(m + 0.085, y + lead / 2 + 0.055); g.fill(); font(0.088); g.fillStyle = GOLD; const sw = g.measureText(r.sub || "").width; g.fillText(r.sub || "", s.w - m - sw, y + lead / 2 + 0.03); font(0.115); g.fillStyle = PALE; g.fillText(cut(r.title, s.w - 2 * m - sw - 0.55), m + 0.36, y + lead / 2 + 0.04); }); }
  else { let y = m + 0.15; y = text(t.title, m, y, s.w - 2 * m, 0.152, 0.19, ink, 600, 3); y = text(t.sub || "", m, y - 0.03, s.w - 2 * m, 0.092, 0.13, soft, 400, 2); text(t.text || "", m, y + 0.08, s.w - 2 * m, 0.1, 0.152, dark ? PALE : INK, 400, Math.max(1, Math.floor((s.h - y - 0.1) / 0.152))); }
  return c;
}

/** A film on the wall: its still, a play mark and its name. Also used for the recorded classes. */
export function drawFilm(h: Hung, im?: HTMLImageElement): HTMLCanvasElement {
  const { thing: t, slot: s } = h, W = 1024, H = Math.round((W * s.h) / s.w), c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!; const film = t.kind === "film";
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#3a170b"); bg.addColorStop(1, "#1c0a05"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (im) { let sx = 0, sy = 0, sw = im.width, sh = im.height; if (film && sw / sh < 1.5) { const k = (sw * 9) / 16; sy = (sh - k) / 2; sh = k; } const r = Math.max(W / sw, H / sh), w = W / r, hh = H / r; sx += (sw - w) / 2; sy += film ? (sh - hh) / 2 : 0; g.drawImage(im, sx, sy, w, hh, 0, 0, W, H); }
  const f = g.createLinearGradient(0, H - 300, 0, H); f.addColorStop(0, "rgba(20,7,3,0)"); f.addColorStop(1, "rgba(20,7,3,.9)"); g.fillStyle = f; g.fillRect(0, H - 300, W, 300);
  g.font = `600 ${film ? 46 : 60}px ${F}`; g.fillStyle = "#fff1dc"; const words = t.title.split(" "), lines: string[] = [""]; for (const w of words) { const k = lines.length - 1, n = lines[k] ? `${lines[k]} ${w}` : w; if (g.measureText(n).width > W - 250 && lines[k]) lines.push(w); else lines[k] = n; }
  const L = lines.slice(0, 2); L.forEach((x, i) => g.fillText(x + (i === 1 && lines.length > 2 ? "…" : ""), 190, H - 62 - (L.length - 1 - i) * (film ? 56 : 70)));
  g.beginPath(); g.arc(104, H - 88, 52, 0, 7); g.fillStyle = "#ffe9cb"; g.fill(); g.fillStyle = "#6a2606"; g.beginPath(); g.moveTo(88, H - 116); g.lineTo(132, H - 88); g.lineTo(88, H - 60); g.fill(); return c;
}
