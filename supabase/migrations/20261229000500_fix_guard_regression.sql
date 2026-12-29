-- Fix a regression: 20261229000200 and 20261229000300 (as first run) decided "privileged caller" with
-- current_user, which is always the owner inside SECURITY DEFINER functions, so the checks applied to nobody.
-- Use private.is_privileged() (JWT role) like every other guard (see 20261210000700_fix_guards.sql).
create or replace function public.guard_profile_role() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (new.role <> old.role or new.staff_role is distinct from old.staff_role)
     and not private.has_role('admin') and not private.is_privileged() then
    raise exception 'role can only be changed by an admin';
  end if;
  return new;
end $$;

create or replace function public.guard_review() returns trigger
language plpgsql security definer set search_path = '' as $$
declare b record;
begin
  if private.is_privileged() then return new; end if;
  if tg_op = 'INSERT' then
    select traveller_id, listing_id, partner_id, status into b from public.bookings where id = new.booking_id;
    if b is null or b.traveller_id <> auth.uid() or b.status not in ('completed') then
      raise exception 'only the traveller on a completed booking can review it';
    end if;
    new.traveller_id := b.traveller_id; new.listing_id := b.listing_id; new.partner_id := b.partner_id;
    new.status := 'pending'; new.published_at := null; new.partner_reply := null; new.partner_replied_at := null; new.moderation_note := null;
  end if;
  return new;
end $$;
revoke execute on function public.guard_profile_role() from public, anon, authenticated;
revoke execute on function public.guard_review() from public, anon, authenticated;
