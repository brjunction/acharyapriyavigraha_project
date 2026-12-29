"use client";
import { Fragment } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { usePlayer } from "@/components/providers";
import { warm, cool } from "@/lib/audio-warm";
import type { HomeTrack } from "./data";
import s from "./home.module.css";

const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function TrackList({ tracks }: { tracks: HomeTrack[] }) {
  const { track, playing, play, toggle } = usePlayer();
  return (
    <ul className={s.tracks}>
      {tracks.map((t) => {
        const mine = track?.slug === t.slug; const on = mine && playing; const href = `/teachings/audio/${t.slug}`; const sub = `${t.place}, ${day(t.date)}`;
        return (
          <li key={t.slug} data-on={mine || undefined}>
            <button className={s.play} aria-label={`${on ? "Pause" : "Play"} ${t.title}`}
              onPointerEnter={() => !mine && warm(t.url)} onPointerLeave={cool} onFocus={() => !mine && warm(t.url)}
              onClick={() => (mine ? toggle() : play({ slug: t.slug, title: t.title, subtitle: sub, duration: t.duration, url: t.url, href, transcript: t.transcript }))}>
              {on ? <Pause size={18} fill="currentColor" strokeWidth={0} /> : <Play size={18} fill="currentColor" strokeWidth={0} className={s.playIcon} />}
            </button>
            <Link href={href}><span className={s.trackTitle}>{t.title.split(" — ").map((x, i) => <Fragment key={i}>{i > 0 && " "}<span>{i > 0 && "— "}{x}</span></Fragment>)}</span><span className={s.trackSub}>{sub}<span>, {Math.round(t.duration / 60)} min</span></span></Link>
            <span className={s.trackTime}>{Math.round(t.duration / 60)} min</span>
          </li>);
      })}
    </ul>
  );
}
