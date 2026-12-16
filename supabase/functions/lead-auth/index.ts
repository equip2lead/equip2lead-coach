// Lead in 21: sign in with a phone (WhatsApp) number and a 4-digit PIN.
// The PIN is stored only as a salted PBKDF2 hash in lead_pins (service role only).
// On success we hand the browser a one-time token it exchanges for a normal Supabase session.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const admin = createClient(URL, SERVICE, { auth: { persistSession: false } });

const ALLOWED = ['https://equip2lead.app', 'https://www.equip2lead.app', 'http://localhost:3123', 'http://localhost:3000'];
function cors(req: Request) {
  const o = req.headers.get('origin') ?? '';
  const ok = ALLOWED.includes(o) || o.endsWith('.vercel.app');
  return {
    'Access-Control-Allow-Origin': ok ? o : ALLOWED[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });

const PHONE = /^\+[1-9][0-9]{6,14}$/;
const PIN = /^[0-9]{4}$/;

async function hashPin(pin: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 120000 },
    key,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
const newSalt = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
const syntheticEmail = (phone: string) => `p${phone.slice(1)}@users.equip2lead.app`;

async function sessionToken(userId: string) {
  const { data: u, error } = await admin.auth.admin.getUserById(userId);
  if (error || !u.user?.email) throw new Error('user');
  const { data, error: e2 } = await admin.auth.admin.generateLink({ type: 'magiclink', email: u.user.email });
  if (e2 || !data.properties?.hashed_token) throw new Error('link');
  return data.properties.hashed_token;
}

async function userFromJwt(req: Request) {
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data } = await admin.auth.getUser(token);
  return data.user ?? null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'method' }, 405);
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return json(req, { error: 'bad_request' }, 400);
  }
  const phone = String(body.phone ?? '').replace(/[\s()-]/g, '');
  const pin = String(body.pin ?? '');

  try {
    if (body.action === 'register') {
      if (!PHONE.test(phone) || !PIN.test(pin)) return json(req, { error: 'invalid' }, 400);
      const { data: taken } = await admin.from('lead_pins').select('user_id').eq('phone', phone).maybeSingle();
      if (taken) return json(req, { error: 'exists' }, 409);
      const { data: created, error } = await admin.auth.admin.createUser({
        email: syntheticEmail(phone),
        email_confirm: true,
        user_metadata: { lead_phone: phone, source: 'lead21' },
      });
      if (error || !created.user) return json(req, { error: 'exists' }, 409);
      const salt = newSalt();
      await admin.from('lead_pins').insert({ user_id: created.user.id, phone, salt, pin_hash: await hashPin(pin, salt) });
      const lang = ['en', 'fr', 'es'].includes(body.lang) ? body.lang : 'en';
      const country = /^[A-Z]{2}$/.test(body.country ?? '') ? body.country : null;
      await admin.from('lead_profiles').upsert({
        user_id: created.user.id,
        phone,
        lang,
        country,
        display_name: String(body.name ?? '').slice(0, 60) || null,
      });
      return json(req, { token_hash: await sessionToken(created.user.id) });
    }

    if (body.action === 'login') {
      if (!PHONE.test(phone) || !PIN.test(pin)) return json(req, { error: 'invalid' }, 400);
      const { data: row } = await admin.from('lead_pins').select('*').eq('phone', phone).maybeSingle();
      if (!row) return json(req, { error: 'not_found' }, 404);
      if (row.locked_until && new Date(row.locked_until) > new Date()) {
        return json(req, { error: 'locked', until: row.locked_until }, 429);
      }
      if ((await hashPin(pin, row.salt)) !== row.pin_hash) {
        const failed = (row.failed ?? 0) + 1;
        const lock = failed >= 5 ? new Date(Date.now() + 15 * 60_000 * 2 ** Math.min(failed - 5, 6)).toISOString() : null;
        await admin.from('lead_pins').update({ failed, locked_until: lock }).eq('user_id', row.user_id);
        return json(req, { error: lock ? 'locked' : 'wrong_pin', left: Math.max(0, 5 - failed), until: lock }, lock ? 429 : 401);
      }
      await admin.from('lead_pins').update({ failed: 0, locked_until: null }).eq('user_id', row.user_id);
      return json(req, { token_hash: await sessionToken(row.user_id) });
    }

    // Signed-in actions
    const user = await userFromJwt(req);
    if (!user) return json(req, { error: 'auth' }, 401);

    if (body.action === 'set_pin') {
      // Change the PIN, or add a phone + PIN to an email account.
      if (!PIN.test(pin)) return json(req, { error: 'invalid' }, 400);
      const { data: mine } = await admin.from('lead_pins').select('phone').eq('user_id', user.id).maybeSingle();
      const usePhone = mine?.phone ?? phone;
      if (!PHONE.test(usePhone)) return json(req, { error: 'invalid' }, 400);
      if (!mine) {
        const { data: taken } = await admin.from('lead_pins').select('user_id').eq('phone', usePhone).maybeSingle();
        if (taken) return json(req, { error: 'exists' }, 409);
      }
      const salt = newSalt();
      await admin.from('lead_pins').upsert({
        user_id: user.id,
        phone: usePhone,
        salt,
        pin_hash: await hashPin(pin, salt),
        failed: 0,
        locked_until: null,
        updated_at: new Date().toISOString(),
      });
      await admin.from('lead_profiles').update({ phone: usePhone }).eq('user_id', user.id);
      return json(req, { ok: true, phone: usePhone });
    }

    if (body.action === 'admin_reset_pin') {
      // Super admin only: give someone a new random PIN. It is shown once and never stored readable.
      const { data: me } = await admin.from('profiles').select('role, email').eq('id', user.id).maybeSingle();
      if (me?.role !== 'super_admin') return json(req, { error: 'forbidden' }, 403);
      const target = String(body.user_id ?? '');
      if (!/^[0-9a-f-]{36}$/i.test(target)) return json(req, { error: 'invalid' }, 400);
      const { data: row } = await admin.from('lead_pins').select('user_id').eq('user_id', target).maybeSingle();
      if (!row) return json(req, { error: 'not_found' }, 404);
      const fresh = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, '0');
      const salt = newSalt();
      const { error } = await admin
        .from('lead_pins')
        .update({ salt, pin_hash: await hashPin(fresh, salt), failed: 0, locked_until: null, updated_at: new Date().toISOString() })
        .eq('user_id', target);
      if (error) return json(req, { error: 'failed' }, 500);
      await admin.from('super_admin_log').insert({
        actor_id: user.id,
        actor_email: me.email ?? user.email ?? '',
        action: 'lead_pin_reset',
        target_user_id: target,
      });
      return json(req, { pin: fresh });
    }

    if (body.action === 'set_email') {
      // Backup email: set it unconfirmed; the browser then sends a sign-in link to confirm it.
      const email = String(body.email ?? '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) return json(req, { error: 'invalid' }, 400);
      const { error } = await admin.auth.admin.updateUserById(user.id, { email });
      if (error) return json(req, { error: /already|exists|registered/i.test(error.message) ? 'exists' : 'failed' }, 409);
      return json(req, { ok: true });
    }

    if (body.action === 'me') {
      const { data: mine } = await admin.from('lead_pins').select('phone').eq('user_id', user.id).maybeSingle();
      const email = user.email?.endsWith('@users.equip2lead.app') ? null : user.email;
      return json(req, { phone: mine?.phone ?? null, email, email_confirmed: !!user.email_confirmed_at && !!email });
    }

    return json(req, { error: 'action' }, 400);
  } catch (e) {
    console.error(e);
    return json(req, { error: 'server' }, 500);
  }
});
