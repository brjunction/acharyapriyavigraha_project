import { sql } from "@/lib/db";

/* Publications (who printed a book or a magazine) are chosen from one list, never typed freely, so one publisher cannot
   stand twice under two spellings. The list is kept in `vocab` (kind "publication"), together with the names already used. */

/** The same name however it is spelled: "Tattva Vicāra Publication" and "Tattva Vichar Publications" have one key. */
export const pubKey = (s: string) => {
  const w = s.normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const own = w.filter((x) => !/^(the|publications?|publishers?|publishing|press)$/.test(x)); return (own.length ? own : w).map((x) => x.replace(/h/g, "").replace(/w/g, "v").replace(/(.)\1+/g, "$1").replace(/(?<=..)a$/, "")).join(" ");
};
export async function publications(): Promise<{ name: string; used: number }[]> {
  return (await sql`select n.name, ((select count(*) from books b where b.publisher = n.name) + (select count(*) from magazines m where m.publisher = n.name))::int as used
    from (select name from vocab where kind = 'publication' union select publisher from books union select publisher from magazines) n where coalesce(n.name, '') <> '' order by lower(n.name)`) as any;
}
/** Adds a name, or gives back the one that is there already under another spelling. */
export async function addPublication(raw: string) {
  const name = raw.replace(/\s+/g, " ").trim().slice(0, 200); const same = (await publications()).find((p) => pubKey(p.name) === pubKey(name)); const keep = same?.name || name;
  await sql`insert into vocab (kind, name) values ('publication', ${keep}) on conflict do nothing`; return { name: keep, existed: !!same };
}
/** True when the name may be saved: empty, or in the list. */
export async function isPublication(v: unknown) { return !v || (await publications()).some((p) => p.name === v); }
/** Renames a publication everywhere it is used. Given the name of another one, the two become one. */
export async function renamePublication(from: string, to: string) {
  await sql`update books set publisher = ${to} where publisher = ${from}`; await sql`update magazines set publisher = ${to} where publisher = ${from}`;
  await sql`delete from vocab where kind = 'publication' and name = ${from}`; await sql`insert into vocab (kind, name) values ('publication', ${to}) on conflict do nothing`;
}
