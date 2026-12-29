/* The towns of his travels, only as his dated recordings name them (title and date), in the order he was there.
   [year, first day, last day, town, country]; days are month.day. A line without a town names only the country.
   The countries of each year are the Studio's list; these stand under them. */
export type Stop = [year: number, from: string, to: string, town: string, country: string];
export const STOPS: Stop[] = [
  [1985, "8.8", "8.8", "", "France"], [1985, "8.21", "8.21", "Zurich", "Switzerland"], [1985, "8.23", "8.23", "Nonville", "France"], [1985, "8.29", "8.29", "", "France"],
  [1986, "7.17", "7.25", "", "France"], [1986, "7.29", "7.30", "Philadelphia", "USA"],
  [1990, "10.26", "11.1", "Brisbane", "Australia"], [1990, "10.29", "10.31", "Cooroy", "Australia"], [1990, "11.1", "11.5", "New Govardhana", "Australia"], [1990, "11.6", "11.10", "Sydney", "Australia"], [1990, "11.11", "11.15", "Melbourne", "Australia"], [1990, "11.16", "11.20", "Adelaide", "Australia"], [1990, "11.21", "11.23", "Perth", "Australia"],
  [1991, "7.26", "7.28", "Paris", "France"], [1991, "7.29", "8.2", "New Mayapur", "France"], [1991, "8.10", "8.11", "Paris", "France"], [1991, "8.14", "8.14", "Radhadesh", "Belgium"], [1991, "8.15", "8.15", "", "Belgium"], [1991, "8.18", "8.18", "Bhaktivedanta Manor", "United Kingdom"], [1991, "8.23", "8.23", "London", "United Kingdom"],
  [1991, "10.5", "10.6", "Tucson", "USA"], [1991, "10.11", "10.13", "Los Angeles", "USA"], [1991, "10.13", "10.13", "Laguna Beach", "USA"], [1991, "10.14", "10.15", "San Diego", "USA"], [1991, "10.17", "10.18", "Denver", "USA"], [1991, "10.19", "10.20", "Dallas", "USA"], [1991, "10.20", "10.21", "Houston", "USA"], [1991, "10.22", "10.22", "Chicago", "USA"], [1991, "10.23", "10.24", "Seattle", "USA"], [1991, "10.26", "10.26", "Chicago", "USA"], [1991, "10.27", "10.28", "Detroit", "USA"], [1991, "10.28", "10.30", "Lansing", "USA"], [1991, "10.31", "10.31", "Miami", "USA"], [1991, "11.5", "11.6", "Alachua", "USA"], [1991, "11.9", "11.9", "New York", "USA"],
  [1991, "12.22", "12.23", "", "Singapore"], [1991, "12.27", "12.28", "Bali", "Indonesia"],
  [1992, "5.20", "5.22", "Brooklyn", "USA"], [1992, "5.24", "5.24", "Towaco", "USA"], [1992, "5.27", "5.28", "Pennsylvania", "USA"], [1992, "5.31", "5.31", "Brooklyn", "USA"], [1992, "6.2", "6.2", "West Virginia", "USA"], [1992, "6.4", "6.7", "Toronto", "Canada"], [1992, "6.9", "6.13", "Vancouver", "Canada"],
  [1992, "6.16", "6.17", "Berkeley", "USA"], [1992, "6.17", "6.17", "San Francisco", "USA"], [1992, "6.19", "6.22", "Los Angeles", "USA"], [1992, "6.22", "6.24", "San Diego", "USA"], [1992, "6.25", "6.25", "Houston", "USA"], [1992, "6.26", "6.26", "Freeport", "USA"],
  [1992, "7.19", "7.24", "Bhaktivedanta Manor", "United Kingdom"], [1992, "7.21", "7.21", "Liverpool", "United Kingdom"], [1992, "7.23", "7.23", "London", "United Kingdom"], [1992, "7.26", "7.26", "", "France"], [1992, "7.27", "7.27", "", "Spain"], [1992, "8.11", "8.11", "Berlin", "Germany"], [1992, "8.14", "8.14", "Heidelberg", "Germany"], [1992, "8.17", "8.17", "London", "United Kingdom"],
  [1992, "9.25", "9.25", "Brisbane", "Australia"], [1992, "9.28", "9.28", "New Govardhana", "Australia"], [1992, "10.1", "10.3", "Cessnock", "Australia"], [1992, "10.19", "10.19", "Bali", "Indonesia"],
  [1993, "5.26", "5.26", "Brooklyn", "USA"],
  [1995, "5.25", "5.25", "San Diego", "USA"], [1995, "6.3", "6.3", "Amherst", "USA"], [1995, "6.7", "6.7", "Towaco", "USA"], [1995, "7.13", "7.13", "", "United Kingdom"],
  [1996, "1.3", "1.6", "", "Mauritius"], [1996, "1.7", "1.9", "Durban", "South Africa"], [1996, "1.9", "1.10", "Johannesburg", "South Africa"],
];
const MONTH = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const md = (x: string) => x.split(".").map(Number) as [number, number];
const num = (x: string) => { const [m, d] = md(x); return m * 100 + d; };
/** 5.20, 5.22 → 20–22 May */
export function days(from: string, to: string) { const [m, d] = md(from), [n, e] = md(to); return m === n ? `${d === e ? d : `${d}–${e}`} ${MONTH[m]}` : `${d} ${MONTH[m]} – ${e} ${MONTH[n]}`; }
/** 1991, 1992, 1993, 1995 → 1991–93, 1995 */
export function yearRuns(ys: number[]) { const r: number[][] = []; for (const y of [...ys].sort((a, b) => a - b)) { const l = r[r.length - 1]; if (l && y === l[1] + 1) l[1] = y; else r.push([y, y]); } return r.map(([a, b]) => (a === b ? `${a}` : b === a + 1 ? `${a}, ${b}` : `${a}–${b}`)).join(", "); }
export type Leg = { country: string; when: string; towns: string[] };
/** One year as he travelled it: a new leg each time the country changes; a country known without a date comes last. */
export function legsOf(year: number, countries: string[]): Leg[] {
  const legs: (Leg & { a: string; b: string })[] = [];
  for (const [y, a, b, town, country] of STOPS) {
    if (y !== year || !countries.includes(country)) continue;
    const l = legs[legs.length - 1];
    if (l?.country === country) { if (num(b) > num(l.b)) l.b = b; if (town && !l.towns.includes(town)) l.towns.push(town); }
    else legs.push({ country, a, b, when: "", towns: town ? [town] : [] });
  }
  return [...legs.map((l) => ({ country: l.country, when: days(l.a, l.b), towns: l.towns })), ...countries.filter((c) => !legs.some((l) => l.country === c)).map((country) => ({ country, when: "", towns: [] }))];
}
export const townsIn = (year: number, country: string) => [...new Set(STOPS.filter((s) => s[0] === year && s[4] === country && s[3]).map((s) => s[3]))];
