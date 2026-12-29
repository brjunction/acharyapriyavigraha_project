/* Closing a book or an issue goes back to where it was opened from (the shelf, the home page, a search), in one step. */
const KEY = "tj_reader_from";
/** Call when a reader is opened from a page of this site. */
export const rememberPlace = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ at: location.pathname + location.search, n: history.length })); } catch {} };
/** Where to go when the reader is closed: true if the browser itself could step back. */
export function leaveReader(router: { back: () => void; push: (h: string) => void }, fallback: string) {
  let from: { at: string; n: number } | null = null; try { from = JSON.parse(sessionStorage.getItem(KEY) || "null"); sessionStorage.removeItem(KEY); } catch {}
  if (from && history.length === from.n + 1) router.back(); else router.push(from?.at || fallback);
}
