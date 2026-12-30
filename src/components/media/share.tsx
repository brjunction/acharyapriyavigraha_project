"use client";
import { useState } from "react";
import { Check, Share2 } from "lucide-react";
/** The phone's own share sheet; on a computer the address is copied. */
export function Share({ className = "" }: { className?: string }) {
  const [ok, setOk] = useState(false);
  const go = async () => { const url = location.origin + location.pathname; try { if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: document.title, url }); return; } await navigator.clipboard.writeText(url); setOk(true); setTimeout(() => setOk(false), 1600); } catch {} };
  return <button onClick={go} className={className}>{ok ? <Check size={15} /> : <Share2 size={15} />}{ok ? "Link copied" : "Share"}</button>;
}
