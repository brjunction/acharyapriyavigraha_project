/* Book text made ready for justified setting. Browsers can break only words of their own dictionaries, so the long
   words of our books (Sanskrit in Roman letters, and Devanagari) would leave wide gaps in justified lines. Here they
   get invisible break points at their syllables. Empty lines left at the end of an imported chapter are dropped. */
import { plainText } from "@/components/cms/doc-text";
const SHY = "\u00AD";
const V = "aāiīuūṛṝḷḹeoêôĀĪŪṚAIUEO";
const ROMAN = /[\p{Script=Latin}\p{M}]{7,}/gu, DEVA = /[\u0900-\u0963\u0970-\u097F]{5,}/gu;
const SYL = /(?:[\u0915-\u0939\u0958-\u095F]\u093C?\u094D)*[\u0904-\u0939\u0958-\u0961]\u093C?(?:[\u093A-\u094C\u094E\u094F\u0962\u0963]|\u094D(?![\u0915-\u0939]))*[\u0900-\u0903]*|[\s\S]/gu;
function roman(w: string) {
  if (!/[^\x00-\x7F]/.test(w)) return w; // plain English: the browser knows it
  const s = w.normalize("NFC"); let out = "", last = 0;
  for (let i = 1; i < s.length - 1; i++) {
    if (!V.includes(s[i - 1]) || V.includes(s[i]) || /[ṁṃḥ]/.test(s[i])) continue;
    let e = i; while (e < s.length && !V.includes(s[e])) e++; if (e >= s.length) break; // consonants up to the next vowel
    const run = s.slice(i, e); const unit = /[kgcjṭḍtdpb]?h?[rlyv]$/.exec(run)?.[0].length || (/[kgcjṭḍtdpb]h$/.test(run) ? 2 : 1); const at = e - Math.min(unit, run.length);
    const cut = run.length > unit ? Math.max(i + 1, at) : i;
    if (cut - last >= 2 && cut >= 2 && s.length - cut >= 3) { out += s.slice(last, cut) + SHY; last = cut; }
    i = e - 1;
  }
  return out + s.slice(last);
}
const deva = (w: string) => { const c = w.match(SYL) || []; return c.length < 5 ? w : c.map((x, i) => (i >= 2 && i <= c.length - 2 ? SHY : "") + x).join(""); };
export const soften = (t: string) => t.replace(ROMAN, roman).replace(DEVA, deva);
const inline = (c: any): any => (Array.isArray(c) ? c.map((x) => (x?.type === "link" ? { ...x, content: inline(x.content) } : typeof x?.text === "string" && !x.styles?.code ? { ...x, text: soften(x.text) } : x)) : typeof c === "string" ? soften(c) : c);
const walk = (b: any): any => ({ ...b, content: ["paragraph", "quote", "bulletListItem", "numberedListItem", "toggleListItem", "checkListItem"].includes(b.type) ? inline(b.content) : b.content, ...(b.children?.length ? { children: b.children.map(walk) } : {}) });
/** The blocks of a chapter, ready for a reader. */
export function bookText(blocks: any[] | undefined): any[] {
  const xs = [...(blocks || [])]; while (xs.length && xs[xs.length - 1].type === "paragraph" && !plainText(xs[xs.length - 1].content).trim() && !xs[xs.length - 1].children?.length) xs.pop();
  return xs.map(walk);
}
