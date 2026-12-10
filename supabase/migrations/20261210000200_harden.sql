-- Hardening after the Supabase security advisor.
-- 1. Role helpers move to a private schema the API does not expose.
-- 2. Trigger functions cannot be called directly.
-- 3. Fixed search_path on every function; citext moves out of public.

create schema if not exists private;
grant usage on schema private to authenticated, anon;

create or replace function private.has_role(r public.user_role) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = r)
$$;
create or replace function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role in ('editor', 'admin'))
$$;
revoke all on function private.has_role(public.user_role) from public;
revoke all on function private.is_staff() from public;
grant execute on function private.has_role(public.user_role) to authenticated, anon;
grant execute on function private.is_staff() to authenticated, anon;

-- Re-point every policy and trigger body at the private helpers, then drop the public ones.
do $$
declare p record; q text; c text;
begin
  for p in select schemaname, tablename, policyname, cmd, qual, with_check from pg_policies where schemaname = 'public' loop
    q := replace(replace(p.qual, 'is_staff()', 'private.is_staff()'), 'has_role(', 'private.has_role(');
    c := replace(replace(p.with_check, 'is_staff()', 'private.is_staff()'), 'has_role(', 'private.has_role(');
    if p.qual is distinct from q or p.with_check is distinct from c then
      execute format('alter policy %I on %I.%I %s %s', p.policyname, p.schemaname, p.tablename,
        case when q is not null then format('using (%s)', q) else '' end,
        case when c is not null then format('with check (%s)', c) else '' end);
    end if;
  end loop;
end $$;

create or replace function public.guard_profile_role() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.role <> old.role and not private.has_role('admin') and current_user not in ('postgres', 'service_role') then
    raise exception 'role can only be changed by an admin';
  end if;
  return new;
end $$;

create or replace function public.guard_partner_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status and not private.is_staff() and current_user not in ('postgres', 'service_role') then
    if not (old.status = 'changes_requested' and new.status = 'in_review') then
      raise exception 'partner status can only be changed by staff';
    end if;
  end if;
  if new.status = 'verified' and old.status <> 'verified' then new.verified_at = now(); end if;
  return new;
end $$;

create or replace function public.guard_moment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if private.is_staff() or current_user in ('postgres', 'service_role') then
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
end $$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)), 80));
  return new;
end $$;

create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (actor_id, action, entity, entity_id, detail)
  values ((select auth.uid()), lower(tg_op), tg_table_name, coalesce(new.id::text, old.id::text),
          case when tg_op = 'UPDATE' then jsonb_build_object('status_from', to_jsonb(old) ->> 'status', 'status_to', to_jsonb(new) ->> 'status') else '{}'::jsonb end);
  return coalesce(new, old);
end $$;

alter function public.touch_updated_at() set search_path = '';
alter function public.audit_immutable() set search_path = '';

drop function public.has_role(public.user_role);
drop function public.is_staff();

-- Trigger functions are never called through the API.
revoke execute on function public.guard_profile_role(), public.guard_partner_status(), public.guard_moment(),
  public.handle_new_user(), public.audit_row(), public.touch_updated_at(), public.audit_immutable() from public, anon, authenticated;

-- citext into the extensions schema.
create schema if not exists extensions;
alter extension citext set schema extensions;
