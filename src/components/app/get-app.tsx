"use client";
import { useRouter, usePathname } from "next/navigation";
import { Download } from "lucide-react";
import { APP } from "@/lib/app-release";

/** Starts the download; from any other page it also opens the page with the install steps. */
export function GetApp({ className = "" }: { className?: string }) {
  const router = useRouter(); const here = usePathname() === APP.page;
  return (
    <a href={APP.file} download="Taptajivanam.apk" onClick={() => { if (!here) setTimeout(() => router.push(`${APP.page}#install`), 500); else document.getElementById("install")?.scrollIntoView({ behavior: "smooth" }); }}
      className={`inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-[#853500] px-6 text-[14px] font-medium text-white shadow-[0_12px_22px_-12px_rgba(133,53,0,.8)] transition hover:bg-[#6b2a00] ${className}`}><Download size={17} />Download for Android</a>
  );
}
