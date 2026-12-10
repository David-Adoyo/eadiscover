-- Owners may edit their own partner profile and listings, but never the fields staff control.
create or replace function public.guard_partner_fields() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if private.is_staff() or current_user in ('postgres', 'service_role', 'supabase_admin') then return new; end if;
  if new.owner_id is distinct from old.owner_id or new.is_demo is distinct from old.is_demo
     or new.founding_partner_until is distinct from old.founding_partner_until or new.verified_at is distinct from old.verified_at
     or new.review_note is distinct from old.review_note or new.slug is distinct from old.slug or new.deleted_at is distinct from old.deleted_at then
    raise exception 'that field can only be changed by staff';
  end if;
  return new;
end $$;
create trigger partners_guard_fields before update on public.partners for each row execute function public.guard_partner_fields();

create or replace function public.guard_listing_fields() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if private.is_staff() or current_user in ('postgres', 'service_role', 'supabase_admin') then
    if new.status = 'published' and old.status is distinct from 'published' then new.published_at = now(); end if;
    return new;
  end if;
  if new.partner_id is distinct from old.partner_id or new.is_demo is distinct from old.is_demo
     or new.published_at is distinct from old.published_at or new.review_note is distinct from old.review_note
     or new.slug is distinct from old.slug or new.deleted_at is distinct from old.deleted_at then
    raise exception 'that field can only be changed by staff';
  end if;
  return new;
end $$;
create trigger listings_guard_fields before update on public.listings for each row execute function public.guard_listing_fields();
revoke execute on function public.guard_partner_fields() from public, anon, authenticated;
revoke execute on function public.guard_listing_fields() from public, anon, authenticated;
