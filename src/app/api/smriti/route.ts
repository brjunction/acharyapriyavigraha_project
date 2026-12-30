import { collection } from "@/components/smriti/data";

export const revalidate = 300;
/** The whole list of Smṛti Bhavan, for its search and for its years and places. */
export async function GET() { return Response.json((await collection()).groups, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600" } }); }
