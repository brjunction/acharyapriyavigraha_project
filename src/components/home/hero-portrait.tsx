/* The home hero's portrait: Śrīla Gurudeva's photograph, large and still, outlined by a temple arch.
   Two fine gold lines and a cream mount; no flower, no turning, no movement. */
export function HeroPortrait({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="hero-arch relative aspect-[4/5.1] w-full p-[10px] sm:p-[13px]">
      <span aria-hidden className="hero-arch-line pointer-events-none absolute inset-0 border-[1.5px] border-[#f3c77a]" />
      <div className="hero-arch-mount relative h-full w-full bg-[#fff6e6] p-[5px] shadow-[0_40px_80px_-34px_rgba(25,6,0,.85)] sm:p-[7px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={1024} height={1536} fetchPriority="high" className="hero-arch-photo block h-full w-full object-cover object-[50%_42%]" />
      </div>
    </div>
  );
}
