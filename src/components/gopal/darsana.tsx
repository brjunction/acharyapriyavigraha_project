"use client";
import { useState } from "react";
import { Viewer } from "@/components/archive/gallery";
import { DARSANA } from "./content";
import s from "./gopal.module.css";

/** Photographs of Him, each in its own shape, never cropped. */
export function Darsana() {
  const [at, setAt] = useState<number | null>(null);
  return <>
    <div className={s.wall}>{DARSANA.map((x, i) => <button key={x.url} onClick={() => setAt(i)} style={{ flexGrow: x.w / x.h, flexBasis: 0, aspectRatio: `${x.w} / ${x.h}` }} aria-label={`${x.caption}, photograph ${i + 1}`}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={x.url} width={x.w} height={x.h} alt="" loading="lazy" /></button>)}</div>
    {at !== null && <Viewer images={DARSANA} at={at} setAt={setAt} about={{ title: "Śrī Gopāl Jiu" }} name="sri-gopal-jiu" />}
  </>;
}
