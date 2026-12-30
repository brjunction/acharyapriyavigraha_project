"use client";
import { usePathname } from "next/navigation";

/** The full footer on the home page; one quiet line everywhere else. */
export function FooterSwitch({ children }: { children: React.ReactNode }) {
  // When Vercel renews the cached home page, the server calls it "/index"; the browser calls it "/". Both are the home page.
  const path = usePathname().replace(/^\/index$/, "/");
  if (path === "/" || path === "/home-new") return <div className="home-foot">{children}</div>;
  return (
    <footer className="mt-14 border-t border-line bg-white">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-4 py-3.5 text-center text-[12.5px] text-ink-3">
        <span className="font-semibold text-ink">Taptajīvanam</span><span>© {new Date().getFullYear()}</span><span aria-hidden className="hidden sm:inline">·</span><span className="w-full sm:w-auto">The complete teachings of Śrī Śrīmad Gour Govinda Swāmī Gurudeva</span>
      </div>
    </footer>
  );
}
