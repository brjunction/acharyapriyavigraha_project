/** The first letter of many alphabets, set like a page of type: every one of them waits for his words. */
const LETTERS = ["अ", "ଅ", "অ", "A", "అ", "அ", "Я", "അ", "ಅ", "અ", "あ", "ਅ", "Ω", "文", "ا", "한", "א", "ა", "ไ", "Ա", "አ"];
const LIT = new Set(["अ", "ଅ", "অ", "A", "Я"]);
export function Scripts() {
  return (
    <div aria-hidden className="grid grid-cols-7 gap-1.5 sm:gap-2">
      {LETTERS.map((x) => <span key={x} className={`flex aspect-square items-center justify-center rounded-[10px] text-[19px] leading-none sm:size-[54px] sm:rounded-xl sm:text-[23px] ${LIT.has(x) ? "bg-saffron text-[#fff1da] shadow-[0_12px_20px_-12px_rgba(133,53,0,.8)]" : "bg-white/70 text-[#a4622a] ring-1 ring-[#ecd9b6]"}`}>{x}</span>)}
    </div>
  );
}
