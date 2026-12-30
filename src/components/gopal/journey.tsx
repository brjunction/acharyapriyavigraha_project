"use client";
/* How Gopāl came: the map stays while the story is read, the road draws itself, and the view comes nearer until He is home. */
import { useEffect, useRef, useState } from "react";
import { STEPS } from "./content";
import { MAP } from "./map-data";
import s from "./gopal.module.css";

const VRN = [115.7, 85.2], PURI = [563.7, 551.4], HOME = [588, 537];
const ROAD = "M115.7 85.200C190 150 262 170 330 236S420 330 470 420S528 520 563.7 551.4C567 543 577 537 588 537";
/** what the map shows: scale, and the point that stands in the middle */
const VIEW = { all: [1, 413, 342], road: [1.12, 390, 350], odisha: [3.2, 560, 520], home: [5.600, 582, 541] } as const;

export function Journey() {
  const [at, setAt] = useState(0); const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const els = Array.from(box.current?.querySelectorAll<HTMLElement>("[data-step]") || []);
    let wait = 0;
    const see = () => { wait = 0; const line = window.innerHeight * (window.innerWidth < 900 ? 0.74 : 0.6); let k = 0; els.forEach((e, i) => { if (e.getBoundingClientRect().top < line) k = i; }); setAt(k); };
    const go = () => { if (!wait) wait = requestAnimationFrame(see); };
    see(); window.addEventListener("scroll", go, { passive: true }); window.addEventListener("resize", go);
    return () => { window.removeEventListener("scroll", go); window.removeEventListener("resize", go); cancelAnimationFrame(wait); };
  }, []);
  const [k, cx, cy] = VIEW[STEPS[at].view]; const tx = MAP.w / 2 - cx * k, ty = MAP.h / 2 - cy * k;
  const pin = ([x, y]: number[]) => ({ left: `${((x * k + tx) / MAP.w) * 100}%`, top: `${((y * k + ty) / MAP.h) * 100}%` });
  const done = STEPS[at].at;
  return (
    <div className={s.journey} ref={box}>
      <div className={s.mapSide}>
        <div className={s.map} role="img" aria-label="Map: the way from Vṛndāvana to Jagannātha Purī and on to Gaḍeigiri">
          <svg viewBox={`0 0 ${MAP.w} ${MAP.h}`} aria-hidden>
            <g className={s.mapMove} style={{ transform: `translate(${tx}px, ${ty}px) scale(${k})` }}>
              <path d={MAP.land} className={s.land} />
              <path d={MAP.rivers} className={s.rivers} style={{ strokeWidth: 0.8 / k ** 0.8 }} />
              <path d={MAP.coast} className={s.coast} style={{ strokeWidth: 1.5 / k ** 0.8 }} />
              <path d={ROAD} className={s.roadAll} style={{ strokeWidth: 1.4 / k ** 0.9, strokeDasharray: `${1 / k ** 0.6} ${6 / k ** 0.6}` }} />
              <path d={ROAD} pathLength={1} className={s.road} style={{ strokeWidth: 3 / k ** 0.9, strokeDasharray: 1, strokeDashoffset: 1 - done, opacity: done ? 1 : 0 }} />
            </g>
          </svg>
          <span className={`${s.pin} ${at < 2 ? s.pinOn : ""}`} style={pin(VRN)}><b>Vṛndāvana</b></span>
          <span className={`${s.pin} ${s.pinLeft} ${at === 3 ? s.pinOn : ""}`} style={pin(PURI)}><b>Jagannātha Purī</b></span>
          <span className={`${s.pin} ${s.pinUp} ${at === 4 ? s.pinOn : ""}`} style={pin(HOME)}><b>Gaḍeigiri</b></span>
          <i className={s.sea} style={pin([690, 640])}>Bay of Bengal</i>
        </div>
      </div>
      <ol className={s.steps}>
        {STEPS.map((x, i) => <li key={x.title} data-step className={i === at ? s.stepOn : ""}>
          <p className={s.where}>{x.place}</p>
          <h3>{x.title}</h3>
          {x.quote && <blockquote>“{x.quote}”<footer>{x.by}</footer></blockquote>}
          <p>{x.text}</p>
          {x.img && /* eslint-disable-next-line @next/next/no-img-element */ <img src={x.img} width={1047} height={818} alt="Thatched houses in Gaḍeigiri" loading="lazy" />}
        </li>)}
      </ol>
    </div>
  );
}
