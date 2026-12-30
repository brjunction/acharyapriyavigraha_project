/* Justified text without holes. The lines are broken by the browser (with the break points of lib/content/book-text);
   what is left are the few short paragraphs, such as names in capitals, whose words cannot be broken and would stand
   far apart. Those are set to the left. The lines themselves never change, so nothing on the page moves. */
export function easeGaps(root: HTMLElement, on: boolean): () => void {
  const ps = Array.from(root.querySelectorAll<HTMLElement>("p, li")); ps.forEach((p) => p.classList.remove("rag")); if (!on) return () => {};
  let dead = false, i = 0; const range = document.createRange();
  const holes = (p: HTMLElement) => {
    const st = getComputedStyle(p); if (st.textAlign !== "justify") return false; const em = parseFloat(st.fontSize); if (p.clientHeight < parseFloat(st.lineHeight) * 1.5) return false;
    const n0 = (p.textContent || "").length, most = n0 < 160 ? 0.38 : n0 < 300 ? 0.5 : 0.75; let lines = 0, bad = 0, y = -1e9, x = 0, gaps = 0, sum = 0; const close = () => { if (gaps) { lines++; if (sum / gaps > em * most) bad++; } gaps = 0; sum = 0; };
    const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n: Node | null;
    while ((n = walk.nextNode())) for (const m of (n.nodeValue || "").matchAll(/\S+/g)) { range.setStart(n, m.index!); range.setEnd(n, m.index! + m[0].length); for (const r of range.getClientRects()) { if (r.top > y + em * 0.7 || r.left < x - em) { close(); y = r.top; } else if (r.left - x > em * 0.08) { gaps++; sum += r.left - x; } x = r.right; } }
    close(); return bad > 0 && bad / Math.max(1, lines) > 0.34;
  };
  const step = () => { if (dead) return; const t = performance.now(); const out: HTMLElement[] = []; while (i < ps.length && performance.now() - t < 7) { const p = ps[i++]; if (p.offsetParent && (p.textContent || "").length < 900 && holes(p)) out.push(p); } out.forEach((p) => p.classList.add("rag")); if (i < ps.length) h = window.setTimeout(step, 12); };
  let h = window.setTimeout(() => (document.fonts ? document.fonts.ready.then(step) : step()), 60);
  return () => { dead = true; clearTimeout(h); };
}
/** Copied words come without the invisible break points. */
export function cleanCopy(e: { clipboardData: DataTransfer; preventDefault: () => void }) { const t = String(window.getSelection() || ""); if (!t.includes("\u00AD")) return; e.clipboardData.setData("text/plain", t.replace(/\u00AD/g, "")); e.preventDefault(); }
