import { NextResponse, after } from "next/server";
import { nowProgramme } from "@/lib/radio/programme";
import { fillLengths } from "@/lib/radio/lengths";

export const dynamic = "force-dynamic";
let looked = 0;
/** The radio's programme around this moment, with the server's clock (a visitor's own clock may be wrong). */
export async function GET() {
  const { now, slots } = await nowProgramme();
  // newly added recordings without a length: read it in the background (at most every ten minutes); they are on the air a few minutes later
  if (Date.now() - looked > 600_000) { looked = Date.now(); after(() => fillLengths(60).catch(() => null)); }
  return NextResponse.json({ now, slots }, { headers: { "cache-control": "no-store", "access-control-allow-origin": "*" } });
}
