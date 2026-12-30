/* His place at the head of the disciples' names. */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VMask } from "@/components/motifs";
import s from "./about.module.css";

export function GuruMaharajaCard() {
  return (
    <Link href="/gurudeva/disciples/hh-haladhara-swami-maharaja" className={`${s.dawn} group grid w-full grid-cols-[minmax(0,1fr)_38%] !border-b-0 items-end rounded-[20px] ring-1 ring-[#efdcbb] sm:grid-cols-[minmax(0,1fr)_250px]`}>
      <VMask name="mandala-saffron" className="absolute -right-16 -top-20 -z-10 size-[380px] text-[#c2621d] opacity-[.14]" />
      <span className="self-center py-7 pl-5 pr-2 sm:py-9 sm:pl-10"><span className="block text-[13.5px] font-medium text-saffron">Founder of Taptajīvanam</span><span className="mt-2 block text-[18px] font-semibold leading-snug [text-wrap:balance] tracking-[-0.02em] text-ink sm:text-[26px]">Śrīla Haladhara Swāmī Guru Mahārāja</span><span className="mt-2 hidden max-w-[30rem] text-[15px] leading-relaxed text-ink-2 sm:block">He travels and preaches all around the world the teachings of Śrīla Gurudeva and Śrīla Prabhupāda.</span><span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-saffron">Read about him<ArrowRight size={16} className="transition group-hover:translate-x-1" /></span></span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/photos/haladhara-cutout.webp" width={883} height={1036} alt="" className="mt-5 block h-auto w-full sm:pr-7" />
    </Link>
  );
}
