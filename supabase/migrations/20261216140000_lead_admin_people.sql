-- The app's admin page: who has an account, how to reach them, how far they got.
-- Super admin only. What people write (actions, reflections) is deliberately left out.
create or replace function public.lead_admin_people()
returns table (
  user_id uuid, name text, phone text, email text, country text, lang text,
  joined_at timestamptz, last_login_at timestamptz, days_done integer,
  last_lesson_at timestamptz, locked_until timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return query
    select p.user_id, p.display_name, coalesce(k.phone, p.phone),
           case when u.email like '%@users.equip2lead.app' then null else u.email::text end,
           p.country, p.lang, p.created_at, u.last_sign_in_at,
           coalesce(g.n, 0)::int, g.last_at, k.locked_until
    from lead_profiles p
    join auth.users u on u.id = p.user_id
    left join lead_pins k on k.user_id = p.user_id
    left join (select lp.user_id uid, count(*) n, max(lp.completed_at) last_at from lead_progress lp group by lp.user_id) g on g.uid = p.user_id
    order by p.created_at desc;
end $$;

revoke execute on function public.lead_admin_people() from public, anon;
grant execute on function public.lead_admin_people() to authenticated;
