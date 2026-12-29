/* One leaf of a book turning over its spine (two facing pages). The page before and the page after are copied as they
   stand, laid on the two sides of a leaf, and the leaf is turned; underneath, the book already shows the new pages. */
const running = new WeakMap<HTMLElement, () => void>();
export const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function half(copy: HTMLElement, side: "left" | "right", w: number) {
  const box = document.createElement("div"); box.style.cssText = `position:absolute;inset:0;overflow:hidden;`;
  copy.style.position = "absolute"; copy.style.top = "0"; copy.style.bottom = "0"; copy.style.right = "auto"; copy.style.width = `${w}px`; copy.style.left = side === "left" ? "0" : `${-w / 2}px`; copy.style.margin = "0"; copy.style.clipPath = "none"; copy.style.visibility = "visible";
  box.appendChild(copy); return box;
}
const shade = (css: string) => { const s = document.createElement("div"); s.style.cssText = `position:absolute;inset:0;pointer-events:none;${css}`; return s; };

/** book: the element the leaf turns in; pages: the part of it that holds the pages; copy(): a copy of its pages as they look now; change(): shows the new pages at once. */
export function turnLeaf(book: HTMLElement, pages: HTMLElement, copy: () => HTMLElement, dir: 1 | -1, change: () => void, ms = 640) {
  running.get(book)?.();
  const before1 = copy(), before2 = copy(); change(); const after = copy();
  const w = book.clientWidth, fwd = dir > 0; const ease = "cubic-bezier(.42,.02,.24,1)";
  const stage = document.createElement("div"); stage.setAttribute("aria-hidden", "true"); stage.style.cssText = "position:absolute;inset:0;z-index:20;pointer-events:none;perspective:3600px;";
  // the page that stays, until the leaf lies on it
  const still = document.createElement("div"); still.style.cssText = `position:absolute;top:0;bottom:0;width:50%;${fwd ? "left:0" : "right:0"};`; still.appendChild(half(before1, fwd ? "left" : "right", w));
  const cast = shade(`background:linear-gradient(${fwd ? "270deg" : "90deg"},rgba(40,24,8,.26),transparent 70%);opacity:0;`); still.appendChild(cast);
  // the light that returns to the page being uncovered
  const open = document.createElement("div"); open.style.cssText = `position:absolute;top:0;bottom:0;width:50%;${fwd ? "right:0" : "left:0"};background:linear-gradient(${fwd ? "90deg" : "270deg"},rgba(40,24,8,.3),rgba(40,24,8,.05) 60%,transparent);`;
  const leaf = document.createElement("div"); leaf.style.cssText = `position:absolute;top:0;bottom:0;width:50%;${fwd ? "right:0;transform-origin:left center" : "left:0;transform-origin:right center"};transform-style:preserve-3d;will-change:transform;`;
  const face = (c: HTMLElement, side: "left" | "right", back: boolean) => { const f = document.createElement("div"); f.style.cssText = `position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;${back ? "transform:rotateY(180deg);" : ""}`; f.appendChild(half(c, side, w)); const s = shade(`background:linear-gradient(${side === "right" ? "90deg" : "270deg"},rgba(40,24,8,.22),rgba(40,24,8,0) 45%,rgba(40,24,8,.1));opacity:${back ? 1 : 0};`); f.appendChild(s); return [f, s] as const; };
  const [front, fs] = face(before2, fwd ? "right" : "left", false); const [back, bs] = face(after, fwd ? "left" : "right", true);
  leaf.append(front, back); stage.append(open, still, leaf); book.appendChild(stage); pages.style.clipPath = fwd ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)"; // only the uncovered page shows from below
  const o = { duration: ms, easing: ease, fill: "forwards" as const };
  leaf.animate([{ transform: "rotateY(0deg)" }, { transform: `rotateY(${fwd ? -180 : 180}deg)` }], o);
  fs.animate([{ opacity: 0 }, { opacity: 1 }], o); bs.animate([{ opacity: 1 }, { opacity: 0 }], o); open.animate([{ opacity: 1 }, { opacity: 0 }], o);
  cast.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], o);
  const end = () => { clearTimeout(t); pages.style.clipPath = ""; stage.remove(); running.delete(book); }; const t = setTimeout(end, ms); running.set(book, end);
}

/** The first opening: the cover lies closed in the middle, then opens over the spine. */
export function openCover(book: HTMLElement, pages: HTMLElement, copy: () => HTMLElement, cover: string, ms = 1000) {
  const w = book.clientWidth; const stage = document.createElement("div"); stage.setAttribute("aria-hidden", "true"); stage.style.cssText = "position:absolute;inset:0;z-index:20;pointer-events:none;perspective:3600px;";
  const leaf = document.createElement("div"); leaf.style.cssText = "position:absolute;top:0;bottom:0;right:0;width:50%;transform-origin:left center;transform-style:preserve-3d;will-change:transform;";
  const front = document.createElement("div"); front.style.cssText = `position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;border-radius:2px 5px 5px 2px;box-shadow:0 30px 60px -24px rgba(64,38,10,.6),0 3px 12px rgba(64,38,10,.18);background:#5b3a1e url("${cover}") center/100% 100%;`; front.appendChild(shade("background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(255,255,255,.12) 2.2%,transparent 5%);"));
  const back = document.createElement("div"); back.style.cssText = "position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg);"; back.appendChild(half(copy(), "left", w));
  leaf.append(front, back); stage.appendChild(leaf); book.appendChild(stage); pages.style.clipPath = "inset(0 0 0 50%)";
  const o = { duration: ms, delay: 420, easing: "cubic-bezier(.5,.02,.2,1)", fill: "both" as const };
  book.animate([{ transform: "translateX(-25%)" }, { transform: "none" }], o); leaf.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }], o);
  book.querySelectorAll<HTMLElement>(":scope > .pr-cast").forEach((x) => x.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], o));
  const end = () => { clearTimeout(t); pages.style.clipPath = ""; stage.remove(); running.delete(book); [book, ...Array.from(book.querySelectorAll(":scope > .pr-cast"))].flatMap((x) => x.getAnimations()).forEach((a) => a.cancel()); }; const t = setTimeout(end, ms + 440); running.set(book, end);
}
