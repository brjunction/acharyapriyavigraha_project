"use client";
/* Photographs of him, each in its own shape, never cut; a touch opens it large. */
import { useState } from "react";
import { Viewer } from "@/components/archive/gallery";
import type { Img } from "@/lib/archive/config";
import s from "./about.module.css";

const ratio = (x: Img) => (x.w && x.h ? x.w / x.h : 0.8);
export function Years({ images, name }: { images: Img[]; name: string }) {
  const [at, setAt] = useState<number | null>(null);
  const pairs = images.reduce<Img[][]>((a, x, i) => { if (i % 2) a[a.length - 1].push(x); else a.push([x]); return a; }, []);
  return (
    <>
      <div className={s.years}>{pairs.map((p, k) => <div key={k} className={s.pair} style={{ flexGrow: p.reduce((n, x) => n + ratio(x), 0) }}>{p.map((x, j) => (
        <button key={x.url} type="button" onClick={() => setAt(k * 2 + j)} aria-label={`Open photo ${k * 2 + j + 1} of ${images.length}`} style={{ flex: `${ratio(x)} 1 0`, aspectRatio: ratio(x) }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={x.url} alt={name} loading="lazy" />
        </button>))}</div>)}</div>
      {at !== null && <Viewer images={images} at={at} setAt={setAt} about={{ title: name }} name="haladhara-swami-guru-maharaja" />}
    </>
  );
}
