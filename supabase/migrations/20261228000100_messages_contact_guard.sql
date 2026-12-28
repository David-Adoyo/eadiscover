-- All traveller–partner contact stays on East Africa Discover.
-- 1. A message thread for every booking and enquiry (written only by the server, after the contact filter).
-- 2. Neither side can read the other's email, phone or website through the public API.
-- 3. A last-line database check that refuses obvious contact details in anything sent between them.

-- ── Last-line check ─────────────────────────────────────────────────────
-- The app filter is far stricter (spaced and spelled-out numbers, "at … dot com", apps, handles).
-- This only catches what must never get through even if app code is bypassed.
create or replace function public.has_contact_details(t text) returns boolean
language sql immutable as $$
  select coalesce(t, '') ~ '\d{9,}'
      or coalesce(t, '') ~* '[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}'
      or coalesce(t, '') ~* '(https?://|www\.)(?!eastafricadiscover\.com)'
      or coalesce(t, '') ~* 'wa\.me/|t\.me/'
$$;

create or replace function public.refuse_contact_details() returns trigger
language plpgsql as $$
declare v text;
begin
  -- Read the field by name through jsonb, so one function serves tables with different columns.
  v := to_jsonb(new) ->> (case tg_table_name when 'messages' then 'body' else 'message' end);
  if public.has_contact_details(v) then
    raise exception 'Contact details can''t be shared here. All contact stays on East Africa Discover.' using errcode = 'check_violation';
  end if;
  return new;
end $$;

-- ── Messages ────────────────────────────────────────────────────────────
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings (id) on delete cascade,
  enquiry_id uuid references public.enquiries (id) on delete cascade,
  sender_id uuid references auth.users (id) on delete set null,
  sender_role text not null check (sender_role in ('traveller', 'partner', 'team')),
  body text not null check (char_length(body) between 1 and 2000),
  read_at timestamptz,
  created_at timestamptz not null default now(),
  check ((booking_id is null) <> (enquiry_id is null))
);
create index messages_booking_idx on public.messages (booking_id, created_at) where booking_id is not null;
create index messages_enquiry_idx on public.messages (enquiry_id, created_at) where enquiry_id is not null;
alter table public.messages enable row level security;

create policy "messages: parties read" on public.messages for select using (
  (select private.is_staff())
  or exists (select 1 from public.bookings b left join public.partners p on p.id = b.partner_id
             where b.id = booking_id and (b.traveller_id = (select auth.uid()) or p.owner_id = (select auth.uid())))
  or exists (select 1 from public.enquiries e left join public.partners p on p.id = e.partner_id
             where e.id = enquiry_id and (e.user_id = (select auth.uid()) or p.owner_id = (select auth.uid()))));
-- No insert/update/delete policies: only the server writes messages, after checking the sender and the text.
grant select on public.messages to authenticated;
revoke insert, update, delete on public.messages from anon, authenticated;

create trigger messages_contact before insert or update of body on public.messages for each row execute function public.refuse_contact_details();
create trigger enquiries_contact before insert or update of message on public.enquiries for each row execute function public.refuse_contact_details();
create trigger bookings_contact before insert or update of message on public.bookings for each row execute function public.refuse_contact_details();

-- ── Hide contact columns from the public API ────────────────────────────
-- Row policies can't hide columns, so swap the table-wide SELECT grant for a column list without them.
-- The server (service role) still reads them, for staff, verification and sending our own emails.
do $$
declare
  spec record; cols text;
begin
  for spec in select * from (values
      ('partners', array['phone', 'website']),
      ('bookings', array['traveller_email']),
      ('enquiries', array['email'])
    ) as s(tbl, hidden)
  loop
    select string_agg(quote_ident(column_name), ', ' order by ordinal_position) into cols
      from information_schema.columns
     where table_schema = 'public' and table_name = spec.tbl and column_name <> all (spec.hidden);
    execute format('revoke select on public.%I from anon, authenticated', spec.tbl);
    execute format('grant select (%s) on public.%I to anon, authenticated', cols, spec.tbl);
  end loop;
end $$;
