"use client";
/* Justified text without holes, for every page (the rule itself is in app/justify.css). The browser breaks the lines and
   hyphenates; in a short or narrow paragraph a line can still be left with words standing far apart. Its long Sanskrit words, which no
   browser can hyphenate, then get invisible break points, and if that is not enough the paragraph is, as a typesetter does, set a hair tighter or looser, never visibly, which breaks its lines at better places. Only when nothing helps
   (names in a narrow column, or two lines whose first would be stretched) is it set to the left. Whole lines are not added by the tightening, so the page keeps still.
   The book readers do this themselves. */
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { soften } from "@/lib/content/book-text";
import { cleanCopy } from "@/components/books/justify";

const TRY = [-0.006, 0.006, -0.012, 0.012, -0.018, 0.018];
const OUT = ".rdr, .pr-flow, .folio";

/* Names written without marks: browsers never break a word with a capital, so their break points are given here. */
const NAMES = "Bhu-ba-nes-war Bhakti-ve-danta Bhakti-sid-dhanta Bha-ga-va-tam Bha-ga-vad Pra-bhu-pada Hala-dhara Maha-raja Maya-pur Vrin-da-van Vrin-da-vana Jagan-nath Jagan-natha Jagat-singh-pur Vai-ja-yanti Mada-na-lasa Cai-tanya Chai-tanya Go-vinda Gaudi-ya Krish-na".split(" ");
const NAME = new Map(NAMES.map((n) => [n.replace(/-/g, ""), n.replace(/-/g, "\u00AD")])), ANY = new RegExp(`\\b(${[...NAME.keys()].join("|")})(?![\\p{L}\\p{M}])`, "gu");

export function JustifyText() {
  const path = usePathname();
  useEffect(() => {
    const root = document.getElementById("main"); if (!root) return;
    const done = new WeakMap<HTMLElement, string>(), range = document.createRange();
    let queue: HTMLElement[] = [], timer = 0, dead = false, fresh = false;

    const keyOf = (p: HTMLElement) => { const t = p.textContent || ""; return `${p.clientWidth}:${t.length}:${t.slice(0, 24)}`; };
    /** The space between the words of the loosest line, in em (its middle value, so that an icon or a padded link does not count). */
    const widest = (p: HTMLElement, em: number) => {
      let y = -1e9, x = 0, max = 0, gaps: number[] = [], n: Node | null; const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      const close = () => { if (gaps.length) max = Math.max(max, gaps.sort((a, b) => a - b)[gaps.length >> 1]); gaps = []; };
      while ((n = walk.nextNode())) for (const m of (n.nodeValue || "").matchAll(/\S+/g)) {
        range.setStart(n, m.index!); range.setEnd(n, m.index! + m[0].length);
        for (const r of range.getClientRects()) { if (Math.abs(r.top - y) > em * 0.7 || r.left < x - em) { close(); y = r.top; } else if (r.left - x > em * 0.08) gaps.push(r.left - x); x = r.right; }
      }
      close(); return max / em;
    };
    const ease = (p: HTMLElement) => {
      const text = p.textContent || ""; if (text.length < 20 || text.length > 1500 || !p.clientWidth) return;
      const key = keyOf(p); if (done.get(p) === key) return;
      p.style.removeProperty("letter-spacing"); if (p.dataset.eased) { p.style.removeProperty("text-align"); delete p.dataset.eased; }
      done.set(p, key);
      const st = getComputedStyle(p); if (st.textAlign !== "justify") return;
      const em = parseFloat(st.fontSize), h0 = p.clientHeight; if (h0 < parseFloat(st.lineHeight) * 1.5) return;
      let h = h0; const own = parseFloat(st.letterSpacing) / em || 0; let best = widest(p, em), at = 0; if (best < 0.8) return;
      if (/pretty|balance/.test(st.getPropertyValue("text-wrap"))) { p.style.setProperty("text-wrap", "wrap"); h = p.clientHeight; best = widest(p, em); if (best < 0.8) return; } // those leave lines short
      p.querySelectorAll<HTMLElement>("[class*=nowrap]").forEach((k) => { if ((k.textContent || "").length > 12) k.style.whiteSpace = "normal"; }); // dates and phrases held together may break here
      const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n: Node | null, soft = !!p.querySelector("[class*=nowrap]");
      while ((n = walk.nextNode())) { const v = n.nodeValue || "", t = v.includes("\u00AD") ? v : soften(v.replace(/\u00A0/g, " ")).replace(ANY, (w) => NAME.get(w)!); if (t !== v) { n.nodeValue = t; soft = true; } }
      if (soft) { h = p.clientHeight; best = widest(p, em); done.set(p, keyOf(p)); if (best < 0.8) return; }
      for (const t of TRY) {
        p.style.letterSpacing = `${own + t}em`; if (p.clientHeight !== h) continue;
        const w = widest(p, em); if (w < best - 0.05) { best = w; at = t; } if (best < 0.7) break;
      }
      const lines = Math.round(h / parseFloat(st.lineHeight));
      if (best > (lines < 3 ? 0.8 : lines < 4 ? 1.25 : 1.8)) { p.style.removeProperty("letter-spacing"); p.style.textAlign = "left"; p.dataset.eased = "1"; }
      else if (at) p.style.letterSpacing = `${own + at}em`; else p.style.removeProperty("letter-spacing");
    };
    const collect = () => Array.from(root.querySelectorAll<HTMLElement>("p, dd, blockquote, li, .jt")).filter((p) => !p.closest(OUT) && !p.querySelector("p, li, div"));
    const step = () => {
      if (dead) return; if (fresh) { fresh = false; queue = collect(); } const t = performance.now();
      while (queue.length && performance.now() - t < 8) { const p = queue.shift()!; if (p.isConnected) ease(p); }
      timer = queue.length || fresh ? window.setTimeout(step, queue.length ? 10 : 250) : 0;
    };
    const scan = (wait: number) => { fresh = true; if (!timer) timer = window.setTimeout(step, wait); }; // never put off, some pages change all the time

    document.fonts.ready.then(() => { if (!dead) scan(60); });
    const seen = new MutationObserver(() => scan(250)); seen.observe(root, { childList: true, subtree: true });
    let w = innerWidth; const size = () => { if (innerWidth !== w) { w = innerWidth; scan(250); } }; addEventListener("resize", size);
    const copy = (e: ClipboardEvent) => { if (e.clipboardData) cleanCopy(e as unknown as Parameters<typeof cleanCopy>[0]); }; root.addEventListener("copy", copy);
    return () => { dead = true; clearTimeout(timer); seen.disconnect(); removeEventListener("resize", size); root.removeEventListener("copy", copy); };
  }, [path]);
  return null;
}
