"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { readerKind } from "@/lib/reader-pref";
import { rememberPlace } from "@/lib/reader-exit";

/** Opens a book straight in the full-screen reader, at a chapter if one is given. The link itself leads to `href`, the plain
    page (for search engines, new tabs, and those who chose the scrolling reader). The book is fetched when the pointer comes near. */
export function OpenBook({ slug, chapter, href, children, className, title, label }: { slug: string; chapter?: string; href: string; children: React.ReactNode; className?: string; title?: string; label?: string }) {
  const router = useRouter(); const read = `/books/${slug}/read`;
  return <Link href={href} prefetch={false} title={title} aria-label={label} className={className} onMouseEnter={() => readerKind() === "patha" && router.prefetch(read)}
    onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; rememberPlace(); if (readerKind() !== "patha") return; e.preventDefault(); router.push(chapter ? `${read}?c=${chapter}` : read); }}>{children}</Link>;
}
/** A link to a magazine issue: remembers the place, so closing the issue comes back here. */
export function OpenIssue({ href, children, className, title }: { href: string; children: React.ReactNode; className?: string; title?: string }) {
  return <Link href={href} title={title} className={className} onClick={rememberPlace}>{children}</Link>;
}
