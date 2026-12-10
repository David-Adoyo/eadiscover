-- East Africa Discover — core schema (Stage 4).
-- Accounts, partners and verification, listings, saves, enquiries, itineraries,
-- traveller moments, reviews, support, notifications and audit.
-- Every table has row-level security on. Writes that the public site makes
-- without a signed-in user (interest forms) go through the server with the
-- secret key; nothing here is writable by the anonymous role directly.

create extension if not exists citext;

-- ── Enums ────────────────────────────────────────────────────────────────
create type public.user_role as enum ('traveller', 'partner', 'editor', 'admin');
create type public.partner_kind as enum ('guide', 'operator', 'lodge', 'host', 'skipper', 'other');
create type public.verification_status as enum ('applied', 'in_review', 'changes_requested', 'verified', 'rejected', 'suspended');
create type public.check_status as enum ('pending', 'passed', 'failed', 'waived');
create type public.listing_status as enum ('draft', 'in_review', 'published', 'paused', 'archived');
create type public.booking_mode as enum ('enquire', 'request', 'instant');
create type public.enquiry_status as enum ('new', 'in_progress', 'proposal_sent', 'converted', 'closed');
create type public.submission_kind as enum ('interest', 'newsletter', 'enquiry');
create type public.moment_status as enum ('submitted', 'changes_requested', 'approved', 'rejected', 'withdrawn', 'removed');
create type public.review_status as enum ('submitted', 'published', 'rejected');
create type public.case_status as enum ('open', 'waiting', 'resolved');

-- ── Helpers ──────────────────────────────────────────────────────────────
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- ── Profiles ─────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  role public.user_role not null default 'traveller',
  home_country text check (char_length(home_country) <= 80),
  currency char(3) not null default 'USD',
  marketing_consent boolean not null default false,
  marketing_consent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

-- Role checks used by policies. security definer so policies on profiles don't recurse.
create or replace function public.has_role(r public.user_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = r)
$$;
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('editor', 'admin'))
$$;

-- New sign-ups get a traveller profile.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)), 80));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Users may not promote themselves.
create or replace function public.guard_profile_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role <> old.role and not public.has_role('admin') and current_user not in ('postgres', 'service_role') then
    raise exception 'role can only be changed by an admin';
  end if;
  return new;
end $$;
create trigger profiles_guard_role before update on public.profiles for each row execute function public.guard_profile_role();

-- ── Partners and verification ────────────────────────────────────────────
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete restrict,
  name text not null check (char_length(name) between 2 and 120),
  slug text unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  kind public.partner_kind not null,
  market text not null check (market in ('kenya', 'tanzania', 'zanzibar', 'uganda', 'rwanda')),
  base_place text,
  bio text check (char_length(bio) <= 4000),
  website text,
  status public.verification_status not null default 'applied',
  verified_at timestamptz,
  founding_partner_until date,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index partners_owner_idx on public.partners (owner_id);
create index partners_status_idx on public.partners (status) where deleted_at is null;
create trigger partners_touch before update on public.partners for each row execute function public.touch_updated_at();

create table public.partner_checks (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id) on delete cascade,
  check_type text not null check (check_type in ('identity', 'business_registration', 'tourism_licence', 'insurance', 'guide_certification', 'references', 'site_visit', 'bank_details')),
  status public.check_status not null default 'pending',
  evidence_path text,             -- private storage path, never public
  reviewer_id uuid references auth.users (id),
  note text,
  expires_on date,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (partner_id, check_type)
);

-- Partner status may only be set to verified/suspended/rejected by staff.
create or replace function public.guard_partner_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status and not public.is_staff() and current_user not in ('postgres', 'service_role') then
    if not (old.status = 'changes_requested' and new.status = 'in_review') then
      raise exception 'partner status can only be changed by staff';
    end if;
  end if;
  if new.status = 'verified' and old.status <> 'verified' then new.verified_at = now(); end if;
  return new;
end $$;
create trigger partners_guard_status before update on public.partners for each row execute function public.guard_partner_status();

-- ── Listings ─────────────────────────────────────────────────────────────
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,100}$'),
  title text not null check (char_length(title) between 4 and 140),
  summary text check (char_length(summary) <= 400),
  body text,
  market text not null check (market in ('kenya', 'tanzania', 'zanzibar', 'uganda', 'rwanda')),
  destination_slug text,
  category_slug text not null,
  duration_label text,
  booking_mode public.booking_mode not null default 'enquire',
  from_price_minor bigint check (from_price_minor >= 0),
  currency char(3) not null default 'USD',
  price_includes text,
  cancellation_policy text,
  status public.listing_status not null default 'draft',
  is_demo boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index listings_public_idx on public.listings (market, category_slug) where status = 'published' and deleted_at is null;
create trigger listings_touch before update on public.listings for each row execute function public.touch_updated_at();

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  path text not null,
  alt text not null check (char_length(alt) between 8 and 240),
  credit text,
  position smallint not null default 0,
  is_cover boolean not null default false
);
create unique index listing_images_one_cover on public.listing_images (listing_id) where is_cover;

-- ── Saves, itineraries ───────────────────────────────────────────────────
create table public.saves (
  user_id uuid not null references auth.users (id) on delete cascade,
  item_type text not null check (item_type in ('destination', 'experience', 'listing', 'story', 'journey')),
  item_ref text not null check (char_length(item_ref) <= 200),
  collection text not null default 'Saved' check (char_length(collection) <= 60),
  created_at timestamptz not null default now(),
  primary key (user_id, item_type, item_ref)
);

create table public.itineraries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'My journey' check (char_length(title) <= 120),
  month smallint check (month between 1 and 12),
  year smallint check (year between 2025 and 2100),
  travellers smallint check (travellers between 1 and 60),
  notes text check (char_length(notes) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger itineraries_touch before update on public.itineraries for each row execute function public.touch_updated_at();
create table public.itinerary_stops (
  id uuid primary key default gen_random_uuid(),
  itinerary_id uuid not null references public.itineraries (id) on delete cascade,
  position smallint not null,
  place_ref text not null,
  nights smallint check (nights between 0 and 60),
  note text check (char_length(note) <= 1000),
  unique (itinerary_id, position) deferrable initially deferred
);

-- ── Submissions and enquiries ────────────────────────────────────────────
-- Public forms (interest, newsletter, quick enquiry). Server-only inserts.
create table public.submissions (
  id bigint generated always as identity primary key,
  kind public.submission_kind not null,
  topic text not null check (char_length(topic) <= 120),
  email citext not null check (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  name text check (char_length(name) <= 80),
  message text check (char_length(message) <= 2000),
  consent boolean not null,
  consent_text text not null,
  user_id uuid references auth.users (id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);
create index submissions_kind_idx on public.submissions (kind, created_at desc);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  email citext not null,
  name text,
  listing_id uuid references public.listings (id) on delete set null,
  partner_id uuid references public.partners (id) on delete set null,
  itinerary_id uuid references public.itineraries (id) on delete set null,
  travel_month smallint check (travel_month between 1 and 12),
  travel_year smallint,
  travellers smallint,
  message text not null check (char_length(message) <= 4000),
  status public.enquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger enquiries_touch before update on public.enquiries for each row execute function public.touch_updated_at();

-- ── Traveller moments ────────────────────────────────────────────────────
create table public.moment_invitations (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,          -- sha256 of the single-use token; the token itself is never stored
  email citext,
  issued_by uuid not null references auth.users (id),
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid references auth.users (id),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.moments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  invitation_id uuid references public.moment_invitations (id),
  booking_ref text,                          -- linked to a completed booking in Stage 5
  display_name text not null check (char_length(display_name) between 1 and 60),
  description text check (char_length(description) <= 1200),
  place text not null check (char_length(place) <= 120),
  market text check (market in ('kenya', 'tanzania', 'zanzibar', 'uganda', 'rwanda')),
  trip_month smallint check (trip_month between 1 and 12),
  trip_year smallint,
  status public.moment_status not null default 'submitted',
  moderator_note text,
  featured boolean not null default false,
  consent_publish boolean not null,
  consent_people boolean not null,           -- has permission from anyone identifiable
  consent_marketing boolean not null default false,
  consent_terms_version text not null,
  consented_at timestamptz not null default now(),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (consent_publish and consent_people)
);
create index moments_public_idx on public.moments (published_at desc) where status = 'approved';
create trigger moments_touch before update on public.moments for each row execute function public.touch_updated_at();

create table public.moment_images (
  id uuid primary key default gen_random_uuid(),
  moment_id uuid not null references public.moments (id) on delete cascade,
  original_path text not null,               -- private bucket
  public_path text,                          -- derivative, set after moderation
  caption text check (char_length(caption) <= 240),
  alt text check (char_length(alt) <= 240),
  position smallint not null default 0,
  is_cover boolean not null default false
);

-- Travellers may withdraw or edit their own moment; only staff approve, reject or feature.
create or replace function public.guard_moment() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_staff() or current_user in ('postgres', 'service_role') then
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
create trigger moments_guard before update on public.moments for each row execute function public.guard_moment();

-- ── Reviews, support, notifications, audit ───────────────────────────────
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  booking_ref text not null,                 -- reviews require a verified completed booking (Stage 5)
  rating smallint not null check (rating between 1 and 5),
  title text check (char_length(title) <= 120),
  body text check (char_length(body) <= 4000),
  status public.review_status not null default 'submitted',
  created_at timestamptz not null default now(),
  unique (user_id, booking_ref)
);

create table public.support_cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  email citext not null,
  subject text not null check (char_length(subject) <= 160),
  body text not null check (char_length(body) <= 6000),
  status public.case_status not null default 'open',
  assignee_id uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  title text not null,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- Append-only audit log.
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create or replace function public.audit_immutable() returns trigger
language plpgsql as $$ begin raise exception 'audit_log is append-only'; end $$;
create trigger audit_no_update before update or delete on public.audit_log for each row execute function public.audit_immutable();

create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_log (actor_id, action, entity, entity_id, detail)
  values (auth.uid(), lower(tg_op), tg_table_name, coalesce(new.id::text, old.id::text),
          case when tg_op = 'UPDATE' then jsonb_build_object('status_from', to_jsonb(old) ->> 'status', 'status_to', to_jsonb(new) ->> 'status') else '{}'::jsonb end);
  return coalesce(new, old);
end $$;
create trigger partners_audit after insert or update or delete on public.partners for each row execute function public.audit_row();
create trigger partner_checks_audit after insert or update or delete on public.partner_checks for each row execute function public.audit_row();
create trigger listings_audit after insert or update or delete on public.listings for each row execute function public.audit_row();
create trigger moments_audit after insert or update or delete on public.moments for each row execute function public.audit_row();
create trigger reviews_audit after update on public.reviews for each row execute function public.audit_row();

-- ── Row-level security ───────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.partners enable row level security;
alter table public.partner_checks enable row level security;
alter table public.listings enable row level security;
alter table public.listing_images enable row level security;
alter table public.saves enable row level security;
alter table public.itineraries enable row level security;
alter table public.itinerary_stops enable row level security;
alter table public.submissions enable row level security;
alter table public.enquiries enable row level security;
alter table public.moment_invitations enable row level security;
alter table public.moments enable row level security;
alter table public.moment_images enable row level security;
alter table public.reviews enable row level security;
alter table public.support_cases enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_log enable row level security;

-- profiles
create policy "own profile: read" on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy "own profile: update" on public.profiles for update using (id = auth.uid() or public.has_role('admin'));

-- partners: public sees verified, owners see and edit their own, staff see all
create policy "partners: public verified" on public.partners for select using (status = 'verified' and deleted_at is null);
create policy "partners: owner read" on public.partners for select using (owner_id = auth.uid());
create policy "partners: staff read" on public.partners for select using (public.is_staff());
create policy "partners: apply" on public.partners for insert with check (owner_id = auth.uid() and status = 'applied' and not is_demo);
create policy "partners: owner update" on public.partners for update using (owner_id = auth.uid() or public.is_staff());

create policy "checks: owner read" on public.partner_checks for select using (exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = auth.uid()) or public.is_staff());
create policy "checks: owner submit" on public.partner_checks for insert with check (status = 'pending' and exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = auth.uid()));
create policy "checks: staff decide" on public.partner_checks for update using (public.is_staff());

-- listings
create policy "listings: public published" on public.listings for select using (status = 'published' and deleted_at is null and exists (select 1 from public.partners p where p.id = partner_id and p.status = 'verified'));
create policy "listings: owner read" on public.listings for select using (exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = auth.uid()) or public.is_staff());
create policy "listings: owner write" on public.listings for insert with check (status in ('draft', 'in_review') and not is_demo and exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = auth.uid()));
create policy "listings: owner update" on public.listings for update using (exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = auth.uid()) or public.is_staff())
  with check (public.is_staff() or status in ('draft', 'in_review', 'paused', 'archived'));

create policy "listing images: read" on public.listing_images for select using (exists (select 1 from public.listings l where l.id = listing_id));
create policy "listing images: owner write" on public.listing_images for all using (exists (select 1 from public.listings l join public.partners p on p.id = l.partner_id where l.id = listing_id and (p.owner_id = auth.uid() or public.is_staff())));

-- saves and itineraries: owner only
create policy "saves: own" on public.saves for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "itineraries: own" on public.itineraries for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "itinerary stops: own" on public.itinerary_stops for all using (exists (select 1 from public.itineraries i where i.id = itinerary_id and i.user_id = auth.uid()));

-- submissions: server inserts only; staff read
create policy "submissions: staff read" on public.submissions for select using (public.is_staff());
create policy "submissions: staff update" on public.submissions for update using (public.is_staff());

-- enquiries: the traveller, the partner it was sent to, and staff
create policy "enquiries: read" on public.enquiries for select using (user_id = auth.uid() or public.is_staff() or exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = auth.uid()));
create policy "enquiries: create own" on public.enquiries for insert with check (user_id = auth.uid() and status = 'new');
create policy "enquiries: update" on public.enquiries for update using (public.is_staff() or exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = auth.uid()));

-- moments
create policy "moments: public approved" on public.moments for select using (status = 'approved');
create policy "moments: own read" on public.moments for select using (user_id = auth.uid() or public.is_staff());
create policy "moments: own create" on public.moments for insert with check (user_id = auth.uid() and status = 'submitted' and not featured);
create policy "moments: own update" on public.moments for update using (user_id = auth.uid() or public.is_staff());
create policy "moment images: read" on public.moment_images for select using (exists (select 1 from public.moments m where m.id = moment_id and (m.status = 'approved' or m.user_id = auth.uid() or public.is_staff())));
create policy "moment images: own write" on public.moment_images for all using (exists (select 1 from public.moments m where m.id = moment_id and (m.user_id = auth.uid() or public.is_staff())));
create policy "invitations: staff" on public.moment_invitations for all using (public.is_staff()) with check (public.is_staff());

-- reviews: published are public; authors see their own; staff moderate
create policy "reviews: public" on public.reviews for select using (status = 'published');
create policy "reviews: own read" on public.reviews for select using (user_id = auth.uid() or public.is_staff());
create policy "reviews: staff update" on public.reviews for update using (public.is_staff());

-- support and notifications
create policy "support: own" on public.support_cases for select using (user_id = auth.uid() or public.is_staff());
create policy "support: create own" on public.support_cases for insert with check (user_id = auth.uid() and status = 'open');
create policy "support: staff update" on public.support_cases for update using (public.is_staff());
create policy "notifications: own" on public.notifications for select using (user_id = auth.uid());
create policy "notifications: mark read" on public.notifications for update using (user_id = auth.uid());

-- audit: admin read only
create policy "audit: admin read" on public.audit_log for select using (public.has_role('admin'));
