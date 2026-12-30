/* The small pages of the About menu: one quiet reading layout for all of them. */
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SITE } from "@/lib/data";
import { CorrectionForm } from "./correction-form";
import { More, W } from "./more";
import { PRINCIPLES } from "./about-home";

const H = ({ children }: { children: ReactNode }) => <h2 className="mt-10 text-[19px] text-ink first:mt-0 sm:text-[21px]">{children}</h2>;
const P = ({ children }: { children: ReactNode }) => <p className="mt-3 text-[15.5px] leading-[1.75] text-ink-2 [text-wrap:pretty] sm:text-[16px]">{children}</p>;
const A = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} className="font-medium text-saffron underline decoration-[#d9a15a]/60 underline-offset-4 hover:decoration-[#853500]">{children}</Link>;
const Go = ({ href, children }: { href: string; children: ReactNode }) => { const out = href.startsWith("http"); const c = "group mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#853500] px-6 text-[14px] font-medium text-white transition hover:bg-[#6b2a00]"; return out ? <a href={href} target="_blank" rel="noreferrer" className={c}>{children}<ArrowUpRight size={16} /></a> : <Link href={href} className={c}>{children}<ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></Link>; };
const Points = ({ items }: { items: [string, string][] }) => <dl className="mt-5 border-t border-line">{items.map(([t, d]) => <div key={t} className="grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[200px_minmax(0,1fr)]"><dt className="text-[15.5px] font-semibold tracking-[-0.01em] text-ink">{t}</dt><dd className="text-[15px] leading-[1.7] text-ink-2">{d}</dd></div>)}</dl>;

export const SMALL_PAGES: Record<string, { title: string; intro: string; body: () => ReactNode }> = {
  mission: { title: "Mission and principles", intro: "To make every lecture of Śrīla Gurudeva available to everyone.", body: () => (
    <>
      <H>The mission</H>
      <P>In 2019 Śrīla Haladhara Swāmī Guru Mahārāja expressed his cherished desire to create a platform where all the audio lectures of his spiritual master would be available to everyone. Taptajīvanam is the offering of his disciples, grand-disciples and followers to fulfil that wish.</P>
      <P>He wished to explain the mission of his spiritual master, emphasising that everything is present in Śrīla Prabhupāda’s books and that there is no need to seek teachings outside of ISKCON.</P>
      <H>The principles</H>
      <Points items={PRINCIPLES} />
      <Go href="/about/founder">Read about the founder</Go>
    </>) },
  support: { title: "Support the archive", intro: "Hours of recordings are still to be heard, written down, checked and translated. Many hands are needed.", body: () => (
    <>
      <H>How you can serve</H>
      <Points items={[["Transcription", "Writing down a lecture word by word, or checking what others have written."], ["Translation", "Bringing his words into your own language."], ["Audio and film", "Cleaning and improving old recordings."], ["Editing", "Preparing books, articles and the diaries for reading."], ["Recordings and photographs", "Sharing what your family or temple has kept of Śrīla Gurudeva."], ["Design and code", "Working on this website and the apps."]]} />
      <P>Tell us what you would like to do and which languages you know. To support the archive in another way, please write to us as well.</P>
      <Go href="/about/contact">Offer your service</Go>
    </>) },
  "suggest-correction": { title: "Suggest a correction", intro: "Found a mistake in a text, a date, a place or a name? Please tell us. Every correction is compared with its source.", body: () => <CorrectionForm /> },
  subscribe: { title: "Receive the magazine", intro: "Kṛṣṇa Kathāmṛta Bindu, the free digital magazine of Gopal Jiu Publications, comes out on every Ekādaśī.", body: () => (
    <>
      <H>By email</H>
      <P>The magazine is sent by Gopal Jiu Publications. You can subscribe on their website, or write to <a href="mailto:bindu@gopaljiu.org" className="font-medium text-saffron underline decoration-[#d9a15a]/60 underline-offset-4">bindu@gopaljiu.org</a>.</P>
      <Go href="https://gopaljiu.org/krishna-kathamrtabindu/">Subscribe at gopaljiu.org</Go>
      <div className="h-10" />
      <H>Read it here</H>
      <P>Issues of the magazine can also be read on this website, in <A href="/teachings/magazines">Magazines</A>.</P>
    </>) },
  privacy: { title: "Privacy and terms", intro: "This website is a service. It has no advertisements and sells nothing.", body: () => (
    <>
      <H>What is kept about you</H>
      <P>You can hear, read and watch everything without an account. Your own choices, such as the simple or advanced menu, the audio speed and the place where you stopped, are kept in your browser on your own device.</P>
      <P>When you send a correction, an offering or a memory, we keep your words and the name and email you chose to give, only to read it and to reply to you. To hold back unwanted messages, a one-way code is made from your connection and browser. Your address itself is not kept.</P>
      <P>The contact form opens your own email app. Nothing is stored on this website.</P>
      <H>Other services</H>
      <P>Videos are played from YouTube and many recordings from Archive.org. When you play one, that service receives your request, as it would on its own website. The website is hosted by Vercel, which counts visits. If something goes wrong on a page, a short technical note about the error is saved so that we can repair it.</P>
      <H>Using what you find here</H>
      <P>Books, magazines, photographs and recordings belong to their publishers and authors, who are named beside them. Please keep Śrīla Gurudeva’s words complete, name the source when you quote them, and ask us before you publish a larger part.</P>
      <H>Questions</H>
      <P>To see, correct or remove what you once sent us, write to <a href={`mailto:${SITE.email}`} className="font-medium text-saffron underline decoration-[#d9a15a]/60 underline-offset-4">{SITE.email}</a>.</P>
    </>) },
};

export function SmallPage({ slug }: { slug: string }) {
  const p = SMALL_PAGES[slug];
  return (
    <div className="bg-white">
      <section className="border-b border-[#efe4cf] bg-[linear-gradient(120deg,#fdf8ef,#fbead2)]"><div className={`${W} py-10 sm:py-14`}><h1 className="text-[29px] leading-[1.12] text-ink sm:text-[38px]">{p.title}</h1><p className="mt-3 max-w-[42rem] text-[16px] leading-[1.7] text-[#4d3c2e] [text-wrap:pretty] sm:text-[17px]">{p.intro}</p></div></section>
      <div className={`${W} py-12 sm:py-16`}><div className="max-w-[46rem]">{p.body()}</div></div>
      <More at={`/about/${slug}`} />
    </div>
  );
}
