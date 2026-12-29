import { NAME, SWAN } from "./logo-paths";

/** The Taptajīvanam mark: a swan whose wings are lotus petals. Takes the text colour. */
export function SwanMark({ className = "" }: { className?: string }) {
  return <svg viewBox={`0 0 ${SWAN.w} ${SWAN.h}`} fill="currentColor" aria-hidden className={className}><path fillRule="evenodd" d={SWAN.d} /></svg>;
}

/** The name in capitals. The box is the height of the letters (the macron and the tail of the J hang outside), so it centres beside the mark. */
export function NameMark({ className = "" }: { className?: string }) {
  return <svg viewBox={`0 ${-NAME.cap} ${NAME.w} ${NAME.cap}`} fill="currentColor" stroke="currentColor" strokeWidth="1.4" aria-hidden className={`overflow-visible ${className}`}><path d={NAME.d} /></svg>;
}
