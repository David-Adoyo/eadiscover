-- Phase 2 (masterplan v2, sections 7 and 15).
-- 1. Two more listing types: transport (transfers, drivers, vehicle hire) and guide (independent guides and hosts).
-- 2. Category-specific listing details (languages, accessibility, age limits, meeting point and so on) as one object.
-- 3. Least-privilege staff roles on top of the existing admin/editor role.

do $$
declare c record;
begin
  for c in select conrelid::regclass as t, conname from pg_constraint
           where contype = 'c' and conrelid in ('public.listings'::regclass, 'public.commission_rules'::regclass)
             and pg_get_constraintdef(oid) like '%product_type%' and pg_get_constraintdef(oid) like '%celebration%'
             and pg_get_constraintdef(oid) not like '%scope%'
  loop
    execute format('alter table %s drop constraint %I', c.t, c.conname);
  end loop;
end $$;

alter table public.listings drop constraint if exists listings_product_type_check;
alter table public.listings add constraint listings_product_type_check
  check (product_type in ('safari', 'stay', 'day', 'celebration', 'transport', 'guide'));
alter table public.commission_rules drop constraint if exists commission_rules_product_type_check;
alter table public.commission_rules add constraint commission_rules_product_type_check
  check (product_type is null or product_type in ('safari', 'stay', 'day', 'celebration', 'transport', 'guide'));

alter table public.listings add column if not exists details jsonb not null default '{}'::jsonb;
alter table public.listings drop constraint if exists listings_details_check;
alter table public.listings add constraint listings_details_check
  check (jsonb_typeof(details) = 'object' and octet_length(details::text) <= 8000);

-- Planning defaults from masterplan v2 (transport 8–12%, guides 15–20%). Not final: change them in Admin → Commission.
insert into public.commission_rules (scope, product_type, phase, rate_bps, reason)
select * from (values
  ('default', 'transport', 'launch', 1000, 'Planning range, confirm before launch'), ('default', 'transport', 'target', 1200, 'Planning range, confirm before launch'),
  ('default', 'guide', 'launch', 1500, 'Planning range, confirm before launch'), ('default', 'guide', 'target', 1800, 'Planning range, confirm before launch')
) v(scope, product_type, phase, rate_bps, reason)
where not exists (select 1 from public.commission_rules r where r.scope = 'default' and r.product_type = v.product_type);

-- Staff roles. Only people whose role is admin or editor are staff; staff_role narrows what they can do.
-- Empty means: admin = super administrator, editor = content editor (the behaviour before this change).
alter table public.profiles add column if not exists staff_role text
  check (staff_role in ('super', 'operations', 'verification', 'content', 'finance', 'support'));

create or replace function public.guard_profile_role() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (new.role <> old.role or new.staff_role is distinct from old.staff_role)
     and not private.has_role('admin') and current_user not in ('postgres', 'service_role') then
    raise exception 'role can only be changed by an admin';
  end if;
  return new;
end $$;
