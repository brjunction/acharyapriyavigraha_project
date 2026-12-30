/* Opening a book or an issue: the cover rises from its place on the page to the middle of the screen at the first touch,
   while the reader is being fetched, and opens (a book) or lies down (an issue) when the reader is there. So nothing is
   waited for in front of an unchanged page. */
let stage: HTMLElement | null = null, cover: HTMLElement | null = null, since = 0, kind: "book" | "issue" = "book", guard: any;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clear = () => { clearTimeout(guard); stage?.remove(); stage = cover = null; window.removeEventListener("popstate", clear); };

/** from: the element that was clicked, or holds the cover. src: the cover, when `from` shows none. */
export function rise(from: HTMLElement, as: "book" | "issue", src?: string | null) {
  clear(); const img = from.querySelector("img") || (src ? null : from.closest("section, li, article")?.querySelector("img:not([aria-hidden])") as HTMLImageElement | null); const url = img?.currentSrc || img?.src || src; if (!url || calm()) return;
  kind = as; since = performance.now(); const a = (img || from).getBoundingClientRect(); const W = window.innerWidth, H = window.innerHeight; const ratio = img && a.height ? a.width / a.height : 0.7;
  let h = Math.min(H * (as === "issue" ? 0.8 : 0.62), 620), w = h * ratio; if (w > W * 0.7) { w = W * 0.7; h = w / ratio; }
  stage = document.createElement("div"); stage.setAttribute("aria-hidden", "true"); stage.style.cssText = "position:fixed;inset:0;z-index:95;perspective:2200px;overflow:hidden;pointer-events:none;";
  const ground = document.createElement("div"); ground.dataset.g = ""; ground.style.cssText = `position:absolute;inset:0;background:${as === "issue" ? "#e9e6e1" : "#faf7f1"};`; ground.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
  cover = document.createElement("div"); cover.style.cssText = `position:absolute;left:${(W - w) / 2}px;top:${(H - h) / 2}px;width:${w}px;height:${h}px;transform-origin:left center;border-radius:2px 5px 5px 2px;background:#e8dfd0 url("${url}") center/100% 100%;box-shadow:0 34px 70px -28px rgba(50,28,6,.6),0 4px 14px rgba(50,28,6,.16);`;
  const s = img ? a.width / w : 0.8, x = img ? a.left - (W - w) / 2 : w * 0.1, y = img ? a.top + a.height / 2 - H / 2 : 24;
  cover.animate([{ transform: `translate(${x}px,${y}px) scale(${s})`, opacity: img ? 1 : 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.3,.05,.15,1)" });
  stage.append(ground, cover); document.body.appendChild(stage); guard = setTimeout(clear, 12000); window.addEventListener("popstate", clear);
}
/** The reader is on the screen: let the cover give way to it. */
export function arrived() {
  if (!stage || !cover) return; const s = stage, c = cover; const wait = Math.max(0, 400 - (performance.now() - since)); clearTimeout(guard); window.removeEventListener("popstate", clear); stage = cover = null;
  setTimeout(() => { const g = s.querySelector<HTMLElement>("[data-g]")!; const ms = kind === "book" ? 720 : 260; const o = { duration: ms, easing: "cubic-bezier(.45,.02,.25,1)", fill: "forwards" as const };
    if (kind === "book") { c.animate([{ transform: "rotateY(0deg)", opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: "rotateY(-118deg)", opacity: 0 }], o); g.animate([{ opacity: 1 }, { opacity: 0 }], { ...o, delay: 90, duration: ms - 160 }); }
    else { c.animate([{ opacity: 1 }, { opacity: 0 }], o); g.animate([{ opacity: 1 }, { opacity: 0 }], o); }
    setTimeout(() => s.remove(), ms + 30); }, wait);
}
