-- Only signed-in users need the membership check (used inside RLS policies).
revoke all on function public.lead_is_member(uuid) from public, anon;
grant execute on function public.lead_is_member(uuid) to authenticated;
