-- Users may edit their own profile, but never their role, plan, billing or login email.
-- There is exactly one super admin.

create or replace function public.guard_profile_privileges()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  -- Requests from the browser run as anon/authenticated. Admin RPCs (security definer),
  -- auth triggers and the service role run as other users and are not affected.
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.role := 'user';
      new.subscription_tier := 'free';
      new.stripe_customer_id := null;
      new.stripe_subscription_id := null;
      new.subscription_status := null;
      new.subscription_current_period_end := null;
      new.subscription_cancel_at := null;
    elsif (new.id, new.email, new.role, new.subscription_tier, new.stripe_customer_id,
           new.stripe_subscription_id, new.subscription_status,
           new.subscription_current_period_end, new.subscription_cancel_at)
       is distinct from
          (old.id, old.email, old.role, old.subscription_tier, old.stripe_customer_id,
           old.stripe_subscription_id, old.subscription_status,
           old.subscription_current_period_end, old.subscription_cancel_at) then
      raise exception 'not allowed to change role, plan or email' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;

revoke execute on function public.guard_profile_privileges() from public, anon, authenticated;

create or replace trigger guard_profile_privileges
  before insert or update on public.profiles
  for each row execute function public.guard_profile_privileges();

-- Only one super admin, whoever asks.
create unique index if not exists profiles_only_one_super_admin
  on public.profiles (role) where role = 'super_admin';

alter table public.pending_invites
  add constraint pending_invites_no_super_admin check (invited_role <> 'super_admin');
