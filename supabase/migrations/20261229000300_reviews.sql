-- Reviews from eligible travellers only (masterplan v2, sections 16 and 24).
-- A review needs a completed booking that belongs to the reviewer; one review per booking.
-- Reviews start pending and are shown only after staff publish them. Partners may reply once.

-- The first build created an unused placeholder reviews table (booking_ref, user_id). Replace it,
-- but only while it is empty, so no review can ever be lost.
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'reviews' and column_name = 'booking_ref') then
    if exists (select 1 from public.reviews) then
      raise exception 'The old reviews table has rows. Move them by hand before running this change.';
    end if;
    drop table public.reviews cascade;
  end if;
end $$;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete restrict,
  traveller_id uuid not null references auth.users (id) on delete restrict,
  listing_id uuid not null references public.listings (id) on delete restrict,
  partner_id uuid not null references public.partners (id) on delete restrict,
  rating smallint not null check (rating between 1 and 5),
  title text check (char_length(title) <= 120),
  body text not null check (char_length(body) between 20 and 3000),
  display_name text not null check (char_length(display_name) between 1 and 60),
  status text not null default 'pending' check (status in ('pending', 'published', 'rejected')),
  moderation_note text check (char_length(moderation_note) <= 500),
  partner_reply text check (char_length(partner_reply) <= 1500),
  partner_replied_at timestamptz,
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create index if not exists reviews_listing_idx on public.reviews (listing_id, status, published_at desc);
create index if not exists reviews_partner_idx on public.reviews (partner_id, created_at desc);
alter table public.reviews enable row level security;

-- Eligibility is checked in the database, whatever the website sends.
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
drop trigger if exists reviews_guard on public.reviews;
create trigger reviews_guard before insert on public.reviews for each row execute function public.guard_review();

drop policy if exists "reviews: published are public" on public.reviews;
create policy "reviews: published are public" on public.reviews for select using (status = 'published');
drop policy if exists "reviews: own" on public.reviews;
create policy "reviews: own" on public.reviews for select using (traveller_id = (select auth.uid()));
drop policy if exists "reviews: write own" on public.reviews;
create policy "reviews: write own" on public.reviews for insert with check (traveller_id = (select auth.uid()));
-- Updates (moderation, partner replies) go through the server with the secret key, after permission checks.
grant select on public.reviews to anon, authenticated;
grant insert on public.reviews to authenticated;
revoke update, delete on public.reviews from anon, authenticated;
drop trigger if exists reviews_audit on public.reviews;
create trigger reviews_audit after update on public.reviews for each row execute function public.audit_row();

-- Link signed-in visitors' trip requests to their account, so they can follow the status.
create index if not exists submissions_user_idx on public.submissions (user_id, created_at desc);
