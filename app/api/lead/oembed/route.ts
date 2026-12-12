import { NextResponse } from 'next/server';

// Checks a YouTube video for the Leaders admin page: does it exist, may other
// sites play it, and what are its title and channel. YouTube's oEmbed answers
// 401/403 when embedding is turned off and 400/404 when the video is gone.
export const runtime = 'edge';

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return NextResponse.json({ ok: false, reason: 'bad_id' }, { status: 400 });
  const watch = `https://www.youtube.com/watch?v=${id}`;
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`, {
      headers: { 'user-agent': 'Equip2Lead/1.0' },
    });
    if (r.status === 401 || r.status === 403) return NextResponse.json({ ok: false, reason: 'no_embed' });
    if (!r.ok) return NextResponse.json({ ok: false, reason: 'not_found' });
    const j = (await r.json()) as { title?: string; author_name?: string; author_url?: string };
    return NextResponse.json(
      { ok: true, title: j.title ?? '', author: j.author_name ?? '', authorUrl: j.author_url ?? '' },
      { headers: { 'cache-control': 'public, max-age=3600' } },
    );
  } catch {
    return NextResponse.json({ ok: false, reason: 'network' }, { status: 502 });
  }
}
