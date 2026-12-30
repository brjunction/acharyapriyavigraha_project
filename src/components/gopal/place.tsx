"use client";
/* Gaḍeigiri and the places around it, on the two maps of the Gopal Jiu book, drawn again. A place is chosen on the map or by its
   name, and its story stands beside the map. The printed maps can be opened too. */
import { useState } from "react";
import { Map as MapIcon } from "lucide-react";
import { Viewer } from "@/components/archive/gallery";
import { PLACE } from "./place-data";
import s from "./gopal.module.css";

const P = "/photos/gallery/large";
type Spot = { id: string; name: string; at: [number, number]; side?: "left" | "up" | "down"; note?: string; text?: string; img?: [string, number, number, string] };
const HOME: Omit<Spot, "at" | "side"> = { id: "gadeigiri", name: "Gaḍeigiri", note: "The village of Gopāl", text: "A quiet village of mud houses and rice fields, where brass utensils have been sold since Gadai Giri’s time. By long tradition, the first fruit or flower of every garden is offered to Gopāl.", img: ["101", 1047, 678, "The temple of Gopāl"] };
const MAPS: Record<"district" | "coast", { label: string; box: [number, number, number, number]; spots: Spot[] }> = {
  district: { label: "Jagatsinghpur district", box: [90, 40, 1840, 1150], spots: [
    { ...HOME, at: [593, 508], side: "left" },
    { id: "jagannathpur", name: "Jagannāthapura", at: [770, 377], note: "14 kilometres from Gaḍeigiri", text: "Śrīla Gurudeva was born in this village on 2 September 1929. At every festival his mother, Pata-devi, came from here to serve Gopāl. In April 1974, having left home, he walked fourteen kilometres to Gaḍeigiri to ask Gopāl’s permission to take sannyāsa.", img: ["219", 1047, 685, "The house of his birth"] },
    { id: "balikuda", name: "Balikuda", at: [582, 586], note: "3 kilometres from Gaḍeigiri", text: "He went to high school here from 1942 to 1945, while living in Gaḍeigiri with his uncles. By day he studied, in the evening he joined their kīrtana, and early in the morning he was again in Gopāl’s temple." },
    { id: "kujanga", name: "Kujanga", at: [1335, 348], side: "up", note: "Where he was a teacher", text: "He taught at the Bunbehari High School. On 10 April 1974, when the day’s teaching was done, he gave the headmaster his letter of resignation. That night, at midnight, he quietly left home.", img: ["33", 1047, 661, "Bunbehari High School, Kujanga"] },
    { id: "jagatsinghpur", name: "Jagatsinghpur", at: [382, 385], side: "up" }, { id: "paradeep", name: "Paradeep", at: [1578, 400], side: "down" }, { id: "machhgaon", name: "Machhgaon", at: [745, 892] }] },
  coast: { label: "Coastal Odisha", box: [100, 760, 1330, 844], spots: [
    { ...HOME, at: [660, 1117] },
    { id: "puri", name: "Jagannātha Purī", at: [380, 1443], side: "up", note: "Where Gopāl came to Gopal Giri", text: "Gopal Giri served here as cashier of Lord Jagannātha’s temple. The king was so pleased by the kīrtana of the Gaḍeigiri villagers that the temple chronicle, the mādaḷā-pāñji, says their party should always be allowed to sing in the temple." },
    { id: "bhubaneswar", name: "Bhubaneswar", at: [343, 1118], side: "left", note: "Three hours by car", text: "Śrīla Prabhupāda sent him here to establish a temple, and he lived in a small mud hut while it was built. Before any long journey he first made the three hour drive to Gaḍeigiri, to seek the blessings of Gopāl.", img: ["54", 1006, 1300, "ISKCON Bhubaneswar"] },
    { id: "cuttack", name: "Cuttack", at: [393, 945], side: "left", note: "On the way to Gaḍeigiri", text: "In 1974, with Gopāl’s blessings, he spent a night here and took the train to the Himālayas in search of his guru. For pilgrims, the book mentions a daily bus from Cuttack that stops at Gaḍeigiri." },
    { id: "konark", name: "Konark", at: [588, 1393], side: "down" }, { id: "kendrapara", name: "Kendrapara", at: [793, 902] }, { id: "paradeep2", name: "Paradeep", at: [977, 1080], side: "down" }] },
};
const PRINTED = [{ url: "/photos/gopal/map-district.webp", w: 2000, h: 1160, caption: "Jagatsinghpur district, as printed in the Gopal Jiu book" }, { url: "/photos/gopal/map-coast.webp", w: 1405, h: 2000, caption: "The coast of Odisha, as printed in the Gopal Jiu book" }];

export function Place() {
  const [which, setWhich] = useState<"district" | "coast">("district"); const [at, setAt] = useState("gadeigiri"); const [printed, setPrinted] = useState<number | null>(null);
  const m = MAPS[which]; const [bx, by, bw, bh] = m.box; const told = m.spots.filter((x) => x.text); const now = told.find((x) => x.id === at) || told[0]; const u = bw / 1000;
  return (
    <div className={s.place}>
      <div>
        <div className={s.placeTop}>
          <div role="group" aria-label="Which map" className={s.seg}>{(["district", "coast"] as const).map((k) => <button key={k} aria-pressed={which === k} onClick={() => { setWhich(k); setAt("gadeigiri"); }}>{MAPS[k].label}</button>)}</div>
          <button className={s.printed} onClick={() => setPrinted(which === "district" ? 0 : 1)}><MapIcon size={15} />See the printed map</button>
        </div>
        <div key={which} className={`${s.pmap} ${which === "district" ? s.pmapIn : ""}`} style={{ aspectRatio: `${bw} / ${bh}` }}>
          <svg viewBox={m.box.join(" ")} aria-hidden>
            <path d={PLACE[which].land} className={which === "district" ? s.pArea : s.pLand} strokeWidth={1.6 * u} />
            {which === "coast" && <path d={PLACE.coast.area} className={s.pArea} strokeWidth={1.4 * u} />}
            <path d={PLACE[which].roads} className={s.pRoad} strokeWidth={2.2 * u} />
            {which === "district" && <><path d={PLACE.district.walk} className={s.pRoad} strokeWidth={2.2 * u} /><path d={PLACE.district.walk} pathLength={1} className={`${s.pWalk} ${now.id === "jagannathpur" ? s.pWalkOn : ""}`} strokeWidth={4.5 * u} /></>}
          </svg>
          {m.spots.map((x) => { const st = { left: `${((x.at[0] - bx) / bw) * 100}%`, top: `${((x.at[1] - by) / bh) * 100}%` }; const c = `${s.spot} ${x.side ? s["spot_" + x.side] : ""}`;
            return x.text ? <button key={x.id} style={st} className={`${c} ${x.id === "gadeigiri" ? s.spotHome : ""}`} aria-pressed={now.id === x.id} onClick={() => setAt(x.id)}><b>{x.name}</b></button> : <span key={x.id} style={st} className={`${c} ${s.spotDim}`}><b>{x.name}</b></span>; })}
        </div>
      </div>
      <div className={s.placeSide}>
        <div className={s.names}>{told.map((x) => <button key={x.id} aria-pressed={now.id === x.id} onClick={() => setAt(x.id)}>{x.name}</button>)}</div>
        <div key={which + now.id} className={s.fade} aria-live="polite">
          {now.img && <figure>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`${P}/${now.img[0]}.webp`} width={now.img[1]} height={now.img[2]} alt={now.img[3]} loading="lazy" /><figcaption>{now.img[3]}</figcaption></figure>}
          <h3>{now.name}</h3><p className={s.where}>{now.note}</p><p className={s.placeText}>{now.text}</p>
        </div>
      </div>
      {printed !== null && <Viewer images={PRINTED} at={printed} setAt={setPrinted} about={{ title: "Maps of the Gopal Jiu book" }} name="gopal-jiu-map" />}
    </div>
  );
}
