/** The still of a YouTube film, passed on from our own address: a picture on a wall of the 3D house may only come from here. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; if (!/^[\w-]{11}$/.test(id)) return new Response(null, { status: 404 });
  for (const size of ["maxresdefault", "hqdefault"]) {
    try {
      const r = await fetch(`https://i.ytimg.com/vi/${id}/${size}.jpg`, { signal: AbortSignal.timeout(6000) });
      if (r.ok) return new Response(await r.arrayBuffer(), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=2592000" } });
    } catch { /* the next size */ }
  }
  return new Response(null, { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
}
