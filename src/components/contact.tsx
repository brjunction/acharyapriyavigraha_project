"use client";
/* Contact: how to reach Taptajīvanam — write, call, WhatsApp, visit, follow. */
import Link from "next/link";
import { useState } from "react";
import { Mail, Phone, MessageCircle, MapPin, Youtube, Instagram, Facebook, Send, Copy, Check, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { SiteDetails } from "@/lib/site-details";
import { More, W } from "@/components/about/more";

const TOPICS = ["A question", "A correction on the website", "Sending recordings, photos or texts", "Offering service", "Gopāl Jiu magazine", "Something else"];
function CopyBtn({ text, what }: { text: string; what: string }) {
  const [ok, setOk] = useState(false);
  return <button type="button" onClick={() => { navigator.clipboard?.writeText(text); setOk(true); setTimeout(() => setOk(false), 1400); }} aria-label={ok ? "Copied" : `Copy the ${what}`} className="flex size-10 shrink-0 items-center justify-center rounded-full text-[#a57b4c] transition hover:bg-white hover:text-[#853500]">{ok ? <Check size={16} /> : <Copy size={16} />}</button>;
}

export function Contact({ site }: { site: SiteDetails }) {
  const WAYS = ([
    [Mail, "Email", site.email, `mailto:${site.email}`, "We reply within a few days"],
    [Phone, "Phone", site.phone, `tel:${site.phone.replace(/\s/g, "")}`, "India, call or SMS"],
    [MessageCircle, "WhatsApp", "WhatsApp daily offering", site.whatsapp, "Śrīla Gurudeva’s words every day"],
  ] as [LucideIcon, string, string, string, string][]).filter((x) => x[2] && x[3]);
  const FOLLOW = ([[Youtube, "YouTube", site.youtube], [Instagram, "Instagram", site.instagram], [Facebook, "Facebook", site.facebook], [MessageCircle, "WhatsApp", site.whatsapp]] as [LucideIcon, string, string][]).filter((x) => x[2]);
  const [f, setF] = useState({ name: "", email: "", topic: TOPICS[0], message: "" });
  const send = (e: React.FormEvent) => { e.preventDefault(); const body = `${f.message}\n\n— ${f.name}${f.email ? ` (${f.email})` : ""}`; location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${f.topic} — Taptajīvanam website`)}&body=${encodeURIComponent(body)}`; };
  const field = "h-11 w-full rounded-xl border border-[#e0d0b2] bg-white px-3.5 text-[14.5px] text-ink outline-none transition placeholder:text-ink-3 focus:border-[#853500] focus:ring-4 focus:ring-[#853500]/10";
  const label = "mb-1.5 block text-[13px] font-medium text-ink-2";
  return (
    <div className="bg-white">
      <section className="border-b border-[#efe4cf] bg-[linear-gradient(120deg,#fdf8ef,#fbe8ce)]">
        <div className={`${W} grid gap-10 py-11 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16`}>
          <div>
            <h1 className="text-[31px] leading-[1.12] text-ink sm:text-[40px]">We would be glad to hear from you</h1>
            <p className="mt-4 max-w-[30rem] text-[15.5px] leading-[1.7] text-[#4d3c2e] sm:text-[16.5px]">Questions, corrections, recordings to share, or an offer of service: write, call or message Taptajīvanam.</p>
            <ul className="mt-7 border-t border-[#e6cfa6]">
              {WAYS.map(([I, t, v, href, d]) => (
                <li key={t} className="flex items-center gap-2 border-b border-[#e6cfa6]">
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group flex min-w-0 flex-1 items-center gap-4 py-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#853500] text-white transition group-hover:bg-[#6b2a00]"><I size={19} strokeWidth={1.8} /></span>
                    <span className="min-w-0"><span className="block truncate text-[16px] font-semibold tracking-[-0.01em] text-ink transition group-hover:text-saffron">{v}</span><span className="mt-0.5 block text-[13.5px] text-[#6b5847]">{d}</span></span>
                  </a>
                  {t !== "WhatsApp" ? <CopyBtn text={v} what={t === "Email" ? "email address" : "phone number"} /> : <span className="flex size-10 items-center justify-center text-[#a57b4c]" aria-hidden><ArrowUpRight size={17} /></span>}
                </li>))}
            </ul>
            <h2 className="mt-9 text-[15px] text-ink">Follow the daily offering</h2>
            <ul className="mt-3 flex flex-wrap gap-2.5">{FOLLOW.map(([I, t, h]) => <li key={t}><a href={h} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-white/80 px-4 text-[13.5px] font-medium text-ink ring-1 ring-[#ecd9b6] transition hover:bg-white hover:text-saffron hover:ring-[#c9945a]"><I size={16} className="text-[#853500]" />{t}</a></li>)}</ul>
          </div>
          <form onSubmit={send} className="space-y-5 self-start rounded-[20px] bg-white p-5 shadow-[0_40px_70px_-50px_rgba(90,40,5,.7)] ring-1 ring-[#f0e2c8] sm:p-8">
            <div><h2 className="text-[20px] text-ink">Send a message</h2><p className="mt-1 text-[13.5px] text-ink-2">It opens in your email app, ready to send.</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className={label}>Your name</span><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" className={field} /></label>
              <label className="block"><span className={label}>Your email</span><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" className={field} /></label>
            </div>
            <fieldset><legend className={label}>What is it about?</legend><div className="flex flex-wrap gap-2">{TOPICS.map((t) => <button type="button" key={t} aria-pressed={f.topic === t} onClick={() => setF({ ...f, topic: t })} className={`min-h-9 rounded-full border px-3.5 py-1.5 text-left text-[13px] font-medium transition ${f.topic === t ? "border-[#853500] bg-[#853500] text-white" : "border-[#e0d0b2] text-ink-2 hover:border-[#b98a55] hover:text-ink"}`}>{t}</button>)}</div></fieldset>
            <label className="block"><span className={label}>Message</span><textarea required rows={5} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className={`${field} h-auto py-3 leading-relaxed`} /></label>
            <button className="inline-flex h-11 items-center gap-2 rounded-full bg-[#853500] px-6 text-[14px] font-medium text-white transition hover:bg-[#6b2a00]"><Send size={16} />Send message</button>
          </form>
        </div>
      </section>

      <section className={`${W} py-14 sm:py-20`}>
        <h2 className="text-[24px] text-ink sm:text-[30px]">Visit</h2>
        <p className="mt-2 text-[15px] text-ink-2">Temples and places connected with Taptajīvanam.</p>
        <ul className="mt-7 grid border-t border-line sm:grid-cols-2 sm:gap-x-14">
          {site.temples.slice(0, 4).map((l) => (
            <li key={l.name} className="flex items-start gap-4 border-b border-line py-5">
              <MapPin size={19} strokeWidth={1.8} className="mt-0.5 shrink-0 text-[#c2621d]" />
              <div className="min-w-0 flex-1"><h3 className="text-[16px] text-ink"><Link href={l.href} className="transition hover:text-saffron">{l.name}</Link></h3>{l.lines.map((x) => <p key={x} className="text-[14px] leading-relaxed text-ink-2">{x}</p>)}</div>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([l.name, ...l.lines.slice(1)].join(", "))}`} target="_blank" rel="noreferrer" aria-label={`${l.name} on Google Maps`} className="inline-flex shrink-0 items-center gap-1 rounded-full py-0.5 text-[13.5px] font-medium text-saffron underline-offset-4 hover:underline">Map<ArrowUpRight size={14} /></a>
            </li>))}
        </ul>
      </section>
      <More at="/about/contact" />
    </div>
  );
}
