import { picSet } from "@/lib/pic";

/* The main photos of his places, kept as light website files in three widths, each with a tiny blurred copy that is part
   of the page itself: something of the photo is there at once, and the page never jumps. */
type Ready = { name: string; w: number; h: number; files: [number, number][]; blur: string };
const BHUBANESWAR: Ready = { name: "iskcon-bhubaneswar", w: 1440, h: 960, files: [[640, 640], [1200, 1200], [2000, 1440]], blur: "data:image/webp;base64,UklGRqQAAABXRUJQVlA4IJgAAAAQBACdASoUAA0APu1iqU2ppaOiMAgBMB2JZACdAYv+5cAJ+ifhKzetEAD+VGnZc0w6Eqz5sYzvE4tRAmti7rx++UUg8WDk4sJJWs+TFcwePU3wLA+qmPT89KrCY/JrTeRQaEhDVfTnV6lLnqflp6e/ebnpzQRGPz4b+TFsEaPFrpuabfkbv14yKhrgMrwVkK+KIJJVidiAAA==" };
const READY: Record<string, Ready> = {
  "/photos/places/iskcon-bhubaneswar-1200.webp": BHUBANESWAR,
  "/api/media/3986246b-029d-4002-a367-1224903c79f3": BHUBANESWAR, // the same photo as it was first uploaded in the Studio
  "/photos/gallery/large/64.webp": { name: "iskcon-gadei-giri", w: 1800, h: 1575, files: [[640, 640], [1200, 1200], [2000, 1800]], blur: "data:image/webp;base64,UklGRs4AAABXRUJQVlA4IMIAAACwBQCdASoUABIAPu1ur1KppiQiqAgBMB2JYgCxH1AEAfMAeL4xxOjiinnsp6CBTyuOiUQH6AAA/vDdyuLd/0gRRYPlXc7O9tWc69qpHp8aUHbrXB3gKQ4xXcL67NF3WAlKF30YOub1tKlWsP1IJfusE2XaA7BdMr+dddhmPqhZ3/jSz06tMeMH1FPoqsfBG95z/RbSnemcZNwB62LTe44Cg6QlizZ4Cn0J5ZsDsCix4gQwJYh4fzfaOKbpRp8bYcAAAA==" },
  "/photos/gallery/large/219.webp": { name: "iskcon-jagatsinghpur", w: 1047, h: 685, files: [[640, 640], [1200, 1047]], blur: "data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAAAwBACdASoUAA0APu1iqU2ppaOiMAgBMB2JaQAD5UHlJ+lAwrCk3rJCLoAA4n8rFA7tYjErml0TNqaoJlu3z0DGOWcO31NGpex+3KarV7PDVjO0Bz2mp9TbT/jt6eR17rK1lAfEMX00458e4znJGixQkZnTGOeAnzjUn8u4NUnuFDgAAAA=" },
};

/** The photo of a place. `sizes` says how wide it is shown; `first` is for a photo at the top of the page. Photos added
    in the Studio later work too: they come in the right width, with their space kept when their size is known. */
export function PlacePhoto({ src, alt, sizes, first, w, h, className = "" }: { src: string; alt: string; sizes: string; first?: boolean; w?: number; h?: number; className?: string }) {
  const r = READY[src]; const file = (n: number) => `/photos/places/${r.name}-${n}.webp`;
  const from = r ? { src: file(1200), srcSet: r.files.map(([n, px]) => `${file(n)} ${px}w`).join(", "), sizes } : picSet(src, sizes);
  return /* eslint-disable-next-line @next/next/no-img-element */ <img {...from} alt={alt} width={r?.w || w} height={r?.h || h} fetchPriority={first ? "high" : undefined} loading={first ? "eager" : "lazy"} decoding="async"
    style={r ? { backgroundImage: `url(${r.blur})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined} className={`bg-[#efe6d4] ${className}`} />;
}
