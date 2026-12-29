/** One room of the house: cornice, wall with light falling on it, skirting, and a floor that runs away from you. */
export type Tone = "ivory" | "clay" | "night" | "garden";
export function Room({ id, tone, n, title, text, children, action }: { id: string; tone: Tone; n: number; title: string; text: string; children: React.ReactNode; action?: React.ReactNode }) {
  const dark = tone === "clay" || tone === "night";
  return (
    <section id={id} aria-labelledby={`${id}-t`} className={`sbr sbr-${tone} relative isolate scroll-mt-[100px] overflow-hidden`}>
      <div aria-hidden className="sbr-cornice" />
      <div aria-hidden className="sbr-light" />
      <span aria-hidden className="sbr-col left-0" /><span aria-hidden className="sbr-col right-0" />
      <div className="relative mx-auto max-w-[1180px] px-5 pb-12 pt-20 sm:px-10 sm:pb-16 sm:pt-28 xl:px-0">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 sm:mb-14">
          <div className="max-w-2xl"><p className={`text-[13px] tabular-nums ${dark ? "text-[#f0c88a]" : "text-[#9a5a22]"}`}>Room {n}</p>
            <h2 id={`${id}-t`} className={`mt-1 text-[25px] leading-tight sm:text-[32px] ${dark ? "!text-[#fff4df]" : "text-ink"}`}>{title}</h2>
            <p className={`mt-3 text-[15px] leading-relaxed ${dark ? "text-[#f3dcbd]/85" : "text-ink-2"}`}>{text}</p></div>
          {action}
        </header>
        {children}
      </div>
      <div aria-hidden className="sbr-floor"><span /></div>
    </section>
  );
}
