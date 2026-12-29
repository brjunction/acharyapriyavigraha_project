import { guard, json } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { saveCountries } from "@/lib/content/timeline";

/** Save the countries he visited, for every year at once: { countries: { "1994": ["USA"] } }. */
export async function PUT(req: Request) {
  const g = await guard("editor"); if ("res" in g) return g.res; const b = await req.json();
  const countries = await saveCountries(b.countries); revalidatePath("/gurudeva/timeline"); return json({ countries });
}
