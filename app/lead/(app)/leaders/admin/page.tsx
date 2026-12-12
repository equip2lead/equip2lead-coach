'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { parseYouTubeId, thumb, topicName, TOPICS, type Topic, type Video } from '@/lib/lead/videos';

// Admin page for the Leaders library: paste a YouTube link, check it, pick a subject, save.
// Only accounts with the admin role can see or change anything (enforced by the database).

const ORANGE = '#F76707';
type Form = {
  link: string;
  title: string; title_fr: string; title_es: string;
  speaker: string;
  topic: Topic;
  video_lang: 'en' | 'fr' | 'es';
  minutes: string;
  day: string;
  takeaway: string; takeaway_fr: string; takeaway_es: string;
  featured: boolean;
  published: boolean;
  sort: string;
};
const EMPTY: Form = {
  link: '', title: '', title_fr: '', title_es: '', speaker: '', topic: 'vision', video_lang: 'en',
  minutes: '', day: '', takeaway: '', takeaway_fr: '', takeaway_es: '', featured: false, published: true, sort: '100',
};

const REASONS: Record<string, string> = {
  bad_id: 'That does not look like a YouTube link.',
  no_embed: 'The owner of this video does not allow it to play on other sites. Pick another video.',
  not_found: 'This video was not found. It may be private or removed.',
  network: 'Could not reach YouTube. Try again.',
};

export default function LeadersAdmin() {
  const [who, setWho] = useState<'loading' | 'out' | 'denied' | 'admin'>('loading');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [list, setList] = useState<Video[]>([]);
  const [f, setF] = useState<Form>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [check, setCheck] = useState<{ ok: boolean; text: string } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await createClient().from('lead_videos').select('*').order('sort').order('created_at', { ascending: false });
    setList((data ?? []) as Video[]);
  }, []);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return setWho('out');
      const { data: ok } = await sb.rpc('is_admin');
      if (!ok) return setWho('denied');
      setWho('admin');
      load();
    })();
  }, [load]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));

  const runCheck = async () => {
    setMsg(null);
    const id = parseYouTubeId(f.link);
    if (!id) return setCheck({ ok: false, text: REASONS.bad_id });
    setCheck({ ok: true, text: 'Checking…' });
    try {
      const r = await fetch(`/api/lead/oembed?id=${id}`);
      const j = await r.json();
      if (!j.ok) return setCheck({ ok: false, text: REASONS[j.reason] ?? REASONS.network });
      setCheck({ ok: true, text: `OK: plays in the app. Channel: ${j.author}` });
      setF((p) => ({ ...p, title: p.title || j.title, speaker: p.speaker || j.author }));
    } catch {
      setCheck({ ok: false, text: REASONS.network });
    }
  };

  const save = async () => {
    setMsg(null);
    const id = parseYouTubeId(f.link);
    if (!id) return setMsg(REASONS.bad_id);
    if (!f.title.trim() || !f.speaker.trim()) return setMsg('Add a title and the speaker.');
    const row = {
      youtube_id: id,
      title: f.title.trim(),
      title_fr: f.title_fr.trim() || null,
      title_es: f.title_es.trim() || null,
      speaker: f.speaker.trim(),
      topic: f.topic,
      video_lang: f.video_lang,
      minutes: f.minutes ? Math.max(1, Math.round(Number(f.minutes))) : null,
      day: f.day ? Number(f.day) : null,
      takeaway: f.takeaway.trim() || null,
      takeaway_fr: f.takeaway_fr.trim() || null,
      takeaway_es: f.takeaway_es.trim() || null,
      featured: f.featured,
      published: f.published,
      sort: Number(f.sort) || 100,
    };
    setBusy(true);
    const sb = createClient();
    const { error } = editing
      ? await sb.from('lead_videos').update(row).eq('id', editing)
      : await sb.from('lead_videos').insert(row);
    setBusy(false);
    if (error) return setMsg(error.code === '23505' ? 'This video is already in the library.' : `Could not save: ${error.message}`);
    setMsg(editing ? 'Saved.' : 'Added. It is live in the app now.');
    setF(EMPTY);
    setEditing(null);
    setCheck(null);
    load();
  };

  const edit = (v: Video) => {
    setEditing(v.id);
    setCheck(null);
    setMsg(null);
    setF({
      link: `https://youtu.be/${v.youtube_id}`,
      title: v.title, title_fr: v.title_fr ?? '', title_es: v.title_es ?? '',
      speaker: v.speaker, topic: v.topic, video_lang: v.video_lang,
      minutes: v.minutes?.toString() ?? '', day: v.day?.toString() ?? '',
      takeaway: v.takeaway ?? '', takeaway_fr: v.takeaway_fr ?? '', takeaway_es: v.takeaway_es ?? '',
      featured: v.featured, published: v.published, sort: v.sort.toString(),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggle = async (v: Video, k: 'published' | 'featured') => {
    await createClient().from('lead_videos').update({ [k]: !v[k] }).eq('id', v.id);
    load();
  };

  const remove = async (v: Video) => {
    if (!window.confirm(`Remove "${v.title}" from the app?`)) return;
    await createClient().from('lead_videos').delete().eq('id', v.id);
    load();
  };

  if (who === 'loading') return null;

  if (who === 'out' || who === 'denied')
    return (
      <div className="px-5 pt-10">
        <h1 className="text-2xl font-extrabold">Leaders library · Admin</h1>
        {who === 'denied' ? (
          <p className="mt-3 font-bold text-[#8A7B70]">This account is not an admin.</p>
        ) : sent ? (
          <p className="mt-3 font-bold text-[#2F9E44]">Check your email and tap the link.</p>
        ) : (
          <>
            <p className="mt-3 font-bold text-[#8A7B70]">Sign in with your admin email. We will send you a link.</p>
            <input className={inp} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            <button
              className={btn}
              style={{ background: ORANGE }}
              onClick={async () => {
                const { error } = await createClient().auth.signInWithOtp({
                  email: email.trim(),
                  options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/lead/leaders/admin` },
                });
                if (!error) setSent(true);
                else setMsg('Could not send the link.');
              }}
            >
              Send link
            </button>
            {msg && <p className="mt-3 font-bold text-[#E03131]">{msg}</p>}
          </>
        )}
      </div>
    );

  return (
    <div className="px-4 pb-10 pt-6">
      <h1 className="text-2xl font-extrabold">Leaders library · Admin</h1>
      <p className="mt-1 text-sm font-bold text-[#8A7B70]">
        Use only videos from the leader&apos;s own channel or an official one (TEDx, the organisation&apos;s channel). Your own videos can be public or unlisted.
      </p>

      <section className="mt-5 rounded-3xl border-2 border-[#EFE6DD] p-4">
        <h2 className="font-extrabold">{editing ? 'Edit video' : 'Add a video'}</h2>
        <label className={lbl}>YouTube link</label>
        <div className="flex gap-2">
          <input className={inp} value={f.link} onChange={(e) => { set('link', e.target.value); setCheck(null); }} placeholder="https://youtu.be/…" />
          <button className="mt-1 shrink-0 rounded-xl border-2 border-[#EFE6DD] px-3 font-extrabold" onClick={runCheck}>Check</button>
        </div>
        {check && <p className={`mt-2 text-sm font-bold ${check.ok ? 'text-[#2F9E44]' : 'text-[#E03131]'}`}>{check.text}</p>}
        {parseYouTubeId(f.link) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb(parseYouTubeId(f.link)!)} alt="" className="mt-3 aspect-video w-full rounded-2xl object-cover" />
        )}

        <label className={lbl}>Title (English)</label>
        <input className={inp} value={f.title} onChange={(e) => set('title', e.target.value)} />
        <div className="grid grid-cols-2 gap-2">
          <div><label className={lbl}>Title FR (optional)</label><input className={inp} value={f.title_fr} onChange={(e) => set('title_fr', e.target.value)} /></div>
          <div><label className={lbl}>Title ES (optional)</label><input className={inp} value={f.title_es} onChange={(e) => set('title_es', e.target.value)} /></div>
        </div>

        <label className={lbl}>Speaker</label>
        <input className={inp} value={f.speaker} onChange={(e) => set('speaker', e.target.value)} placeholder="e.g. Dr. Denis Ekobena" />
        <p className="mt-1 text-xs font-bold text-[#AFA69C]">Videos whose speaker includes &quot;Denis Ekobena&quot; get their own row.</p>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={lbl}>Subject</label>
            <select className={inp} value={f.topic} onChange={(e) => set('topic', e.target.value as Topic)}>
              {TOPICS.map((t) => <option key={t} value={t}>{topicName('en', t)}</option>)}
            </select>
          </div>
          <div>
            <label className={lbl}>Spoken in</label>
            <select className={inp} value={f.video_lang} onChange={(e) => set('video_lang', e.target.value as Form['video_lang'])}>
              <option value="en">English</option><option value="fr">French</option><option value="es">Spanish</option>
            </select>
          </div>
          <div><label className={lbl}>Length (minutes)</label><input className={inp} inputMode="numeric" value={f.minutes} onChange={(e) => set('minutes', e.target.value.replace(/\D/g, ''))} /></div>
          <div>
            <label className={lbl}>Link to a day (optional)</label>
            <select className={inp} value={f.day} onChange={(e) => set('day', e.target.value)}>
              <option value="">None</option>
              {Array.from({ length: 21 }, (_, i) => <option key={i + 1} value={i + 1}>Day {i + 1}</option>)}
            </select>
          </div>
        </div>

        <label className={lbl}>What to take away (English, one or two sentences)</label>
        <textarea className={inp} rows={2} value={f.takeaway} onChange={(e) => set('takeaway', e.target.value)} />
        <div className="grid grid-cols-2 gap-2">
          <div><label className={lbl}>Take away FR</label><textarea className={inp} rows={2} value={f.takeaway_fr} onChange={(e) => set('takeaway_fr', e.target.value)} /></div>
          <div><label className={lbl}>Take away ES</label><textarea className={inp} rows={2} value={f.takeaway_es} onChange={(e) => set('takeaway_es', e.target.value)} /></div>
        </div>

        <div className="mt-3 flex flex-wrap gap-4 font-bold">
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.featured} onChange={(e) => set('featured', e.target.checked)} /> Start here (featured)</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.published} onChange={(e) => set('published', e.target.checked)} /> Visible in the app</label>
          <label className="flex items-center gap-2">Order <input className="w-16 rounded-lg border-2 border-[#EFE6DD] px-2 py-1" inputMode="numeric" value={f.sort} onChange={(e) => set('sort', e.target.value.replace(/\D/g, ''))} /></label>
        </div>

        <button className={btn} style={{ background: ORANGE }} disabled={busy} onClick={save}>{editing ? 'Save changes' : 'Add to the app'}</button>
        {editing && <button className="mt-2 w-full font-bold text-[#8A7B70]" onClick={() => { setEditing(null); setF(EMPTY); setCheck(null); }}>Cancel</button>}
        {msg && <p className="mt-3 font-bold">{msg}</p>}
      </section>

      <h2 className="mt-7 font-extrabold">In the library ({list.length})</h2>
      <div className="mt-3 grid gap-3">
        {list.map((v) => (
          <div key={v.id} className="flex gap-3 rounded-2xl border-2 border-[#EFE6DD] p-3" style={{ opacity: v.published ? 1 : 0.55 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb(v.youtube_id)} alt="" className="aspect-video w-28 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <div className="line-clamp-2 font-extrabold leading-snug">{v.title}</div>
              <div className="text-xs font-bold text-[#8A7B70]">
                {v.speaker} · {topicName('en', v.topic)} · {v.video_lang.toUpperCase()}{v.day ? ` · Day ${v.day}` : ''}{v.featured ? ' · ★' : ''}
              </div>
              <div className="mt-2 flex flex-wrap gap-3 text-xs font-extrabold uppercase" style={{ color: ORANGE }}>
                <button onClick={() => edit(v)}>Edit</button>
                <button onClick={() => toggle(v, 'published')}>{v.published ? 'Hide' : 'Show'}</button>
                <button onClick={() => toggle(v, 'featured')}>{v.featured ? 'Unfeature' : 'Feature'}</button>
                <button onClick={() => remove(v)} className="text-[#E03131]">Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const lbl = 'mt-3 block text-xs font-extrabold uppercase tracking-wider text-[#6B5A4E]';
const inp = 'mt-1 w-full rounded-xl border-2 border-[#EFE6DD] px-3 py-2 font-bold outline-none focus:border-[#F76707]';
const btn = 'mt-4 w-full rounded-2xl py-3 font-black uppercase tracking-wider text-white disabled:opacity-60';
