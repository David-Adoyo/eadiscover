-- Fix: guard triggers are SECURITY DEFINER, so current_user is always the owner (postgres) inside them
-- and the "privileged caller" bypass applied to everyone. Decide privilege from the request's JWT role instead:
-- API calls made with a user's token are 'authenticated' or 'anon'; the service key is 'service_role';
-- direct database connections (migrations, SQL editor) carry no JWT.
create or replace function private.is_privileged() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', 'none') not in ('authenticated', 'anon')
$$;
revoke all on function private.is_privileged() from public;
grant execute on function private.is_privileged() to authenticated, anon, service_role;

CREATE OR REPLACE FUNCTION public.guard_listing_fields()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if private.is_staff() or private.is_privileged() then
    if new.status = 'published' and old.status is distinct from 'published' then new.published_at = now(); end if;
    return new;
  end if;
  if new.partner_id is distinct from old.partner_id or new.is_demo is distinct from old.is_demo
     or new.published_at is distinct from old.published_at or new.review_note is distinct from old.review_note
     or new.slug is distinct from old.slug or new.deleted_at is distinct from old.deleted_at then
    raise exception 'that field can only be changed by staff';
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.guard_moment()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if private.is_staff() or private.is_privileged() then
    if new.status = 'approved' and old.status <> 'approved' then new.published_at = now(); end if;
    return new;
  end if;
  if new.featured is distinct from old.featured or new.moderator_note is distinct from old.moderator_note then
    raise exception 'only editors can change moderation fields';
  end if;
  if new.status is distinct from old.status and new.status not in ('withdrawn', 'submitted') then
    raise exception 'travellers can only withdraw or resubmit a moment';
  end if;
  if new.status = 'submitted' and old.status not in ('changes_requested', 'submitted') then
    raise exception 'only moments with requested changes can be resubmitted';
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.guard_partner_fields()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if private.is_staff() or private.is_privileged() then return new; end if;
  if new.owner_id is distinct from old.owner_id or new.is_demo is distinct from old.is_demo
     or new.founding_partner_until is distinct from old.founding_partner_until or new.verified_at is distinct from old.verified_at
     or new.review_note is distinct from old.review_note or new.slug is distinct from old.slug or new.deleted_at is distinct from old.deleted_at then
    raise exception 'that field can only be changed by staff';
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.guard_partner_status()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if new.status is distinct from old.status and not private.is_staff() and not private.is_privileged() then
    if not (old.status = 'changes_requested' and new.status = 'in_review') then
      raise exception 'partner status can only be changed by staff';
    end if;
  end if;
  if new.status = 'verified' and old.status <> 'verified' then new.verified_at = now(); end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.guard_profile_role()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if new.role <> old.role and not private.has_role('admin') and not private.is_privileged() then
    raise exception 'role can only be changed by an admin';
  end if;
  return new;
end $function$;
