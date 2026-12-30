"use client";
import { useState } from "react";
/** Which of n parts is looked at. Nothing turns by itself: it changes only under the visitor's hand. */
export function usePick(n: number, start = 0) { const [at, setAt] = useState(start); return { at, pick: (i: number) => setAt((i + n) % n) }; }
