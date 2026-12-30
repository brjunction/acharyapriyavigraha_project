"use client";
/* The names, with a way to find one's own. */
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { W } from "./more";
import { CORE, FIRST, LEAD, ORDER, REGIONS, WEB, type Part } from "./thanks-data";
import s from "./thanks.module.css";

const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const HON = /^((?:Late )?(?:His Grace|Her Grace|Bhaktin|Bhakta|Mr\.)) (.+)$/;
const Name = ({ t }: { t: string }) => { const m = HON.exec(t); return m ? <><span className={s.hon}>{m[1]}</span> <b>{m[2]}</b></> : <b>{t}</b>; };
function Devotee({ t }: { t: string }) {
  const [, who, kin] = /^(.*?)(?: (\(.+\)))?$/.exec(t)!; const pair = who.split(" and ");
  return <li><span>{pair.map((p, i) => <span key={p}>{i > 0 && <span className={s.hon}> and </span>}<Name t={p} /></span>)}</span>{kin && <small>{kin.split("GGS").map((x, i) => <span key={i}>{i > 0 && <abbr title="Disciple of Srila Gour Govinda Swami" className="no-underline">GGS</abbr>}{x}</span>)}</small>}</li>;
}
const List = ({ names, few }: { names: string[]; few?: boolean }) => <ul className={s.list} data-few={few || names.length < 2 ? "" : undefined}>{names.map((n) => <Devotee key={n} t={n} />)}</ul>;
const H = ({ children }: { children: React.ReactNode }) => <h2 className={`${s.serif} pb-5 text-[28px] font-normal leading-tight text-[#7d1f43] sm:text-[34px]`}>{children}</h2>;

export function ThanksNames() {
  const [q, setQ] = useState(""); const f = plain(q.trim());
  const keep = useMemo(() => (p: Part) => ({ ...p, names: f ? p.names.filter((n) => plain(n).includes(f)) : p.names, note: f ? undefined : p.note }), [f]);
  const core = CORE.map(keep).filter((p) => p.names.length); const web = keep(WEB);
  const regions = REGIONS.map((r) => ({ ...r, countries: r.countries.map((c) => ({ ...c, parts: c.parts.map(keep).filter((p) => p.names.length) })).filter((c) => c.parts.length) })).filter((r) => r.countries.length);
  const first = !f || plain(FIRST).includes(f); const none = !first && !core.length && !regions.length && !web.names.length;
  return (
    <div id="names" className={s.anchor}>
      <div className={s.bar}><div className={`${W} flex items-center gap-6 max-sm:flex-col-reverse max-sm:items-stretch max-sm:gap-0`}>
        <nav aria-label="Parts of the list" className={`${s.jump} min-w-0 flex-1`}>{[["thanks", "First of all"], ...REGIONS.map((r) => [r.id, r.name]), ["web", "Web designers"], ["prayer", "Prayer"]].map(([h, l]) => <a key={h} href={`#${h}`} onClick={() => setQ("")}>{l}</a>)}</nav>
        <label className="relative my-2 shrink-0 max-sm:mb-0 sm:w-[230px]"><Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a3798a]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a name" aria-label="Find a name" className="h-10 w-full !rounded-full border border-[#ecd3d9] bg-white pl-10 pr-9 text-[14px] outline-none transition focus:border-[#a3365e] focus:ring-4 focus:ring-[#a3365e]/10" />
          {q && <button type="button" onClick={() => setQ("")} aria-label="Clear" className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8d777c] hover:bg-[#fbeef0]"><X size={14} /></button>}</label>
      </div></div>

      <div className={s.names}><div className={`${W} pb-14 pt-12 sm:pb-20 sm:pt-16`}>
        {first && <div id="thanks" className={`${s.first} ${s.anchor} pb-12 sm:pb-14`}>{!f && <span className="mx-auto mb-5 block max-w-[40rem] text-[16px] leading-[1.7] text-[#5d4b50] [text-wrap:balance]">{LEAD}</span>}<p>{FIRST}</p></div>}
        {core.length > 0 && <section aria-label="Devotees">
          {!f && <p className="pb-5 text-center text-[13.5px] text-[#8d777c]">[{ORDER}]:</p>}
          <div className="mx-auto max-w-[860px]">{core.map((p, i) => <div key={i} className="border-t border-[#f0dfe2] py-5"><List names={p.names} few={i === 0} />{p.note && <p className={s.note}>{p.note}</p>}</div>)}</div>
        </section>}
        {regions.map((r) => (
          <section key={r.id} id={r.id} className={`${s.anchor} pt-14 sm:pt-[72px]`}><H>{r.name}</H>
            {r.countries.map((c) => c.parts.map((p, i) => (
              <div key={c.name + i} className={s.place}>
                <h3 className="text-[16px] leading-[1.45] text-[#7d1f43] min-[900px]:pt-[5px]">{p.name || c.name}{p.name && <span className="block text-[13.5px] font-normal tracking-normal text-[#8d777c]">{c.name}</span>}</h3>
                <div><List names={p.names} />{p.note && <p className={s.note}>{p.note}</p>}</div>
              </div>)))}
          </section>))}
        {web.names.length > 0 && <section id="web" className={`${s.anchor} pt-14 sm:pt-[72px]`}><H>Web designers and web hosts</H><div className="border-t border-[#f0dfe2] pt-5"><List names={web.names} />{web.note && <p className={s.note}>{web.note}</p>}</div></section>}
        {none && <p className="py-20 text-center text-[15.5px] text-[#6d5a5e]">No name like “{q}” is in the list.</p>}
      </div></div>
    </div>
  );
}
