-- Stage 4–5: partner pricing, commission rules (versioned), bookings, payments,
-- refunds, commission ledger, off-platform reports, payouts, webhook idempotency,
-- rate limiting and storage buckets.
--
-- Money is stored in minor units (cents) as bigint. Every money-moving row is
-- written only by the server with the service key; travellers and partners can
-- read their own rows through row-level security.

-- ── Listing price split ──────────────────────────────────────────────────
alter table public.listings
  add column if not exists product_type text not null default 'safari'
    check (product_type in ('safari', 'stay', 'day', 'celebration')),
  add column if not exists pass_through_minor bigint not null default 0 check (pass_through_minor >= 0),
  add column if not exists pass_through_note text check (char_length(pass_through_note) <= 400),
  add column if not exists capacity smallint check (capacity between 1 and 500),
  add column if not exists review_note text;

alter table public.partners
  add column if not exists phone text check (char_length(phone) <= 40),
  add column if not exists licence_number text check (char_length(licence_number) <= 80),
  add column if not exists review_note text,
  add column if not exists terms_version text,
  add column if not exists terms_accepted_at timestamptz;

-- ── Platform settings (single row) ───────────────────────────────────────
create table public.platform_settings (
  id boolean primary key default true check (id),
  processing_fee_policy text not null default 'absorbed' check (processing_fee_policy in ('absorbed', 'passed_to_partner')),
  processing_fee_bps integer not null default 0 check (processing_fee_bps between 0 and 1000),
  founding_partner_cap integer check (founding_partner_cap between 0 and 500),
  founding_rate_bps integer not null default 1000 check (founding_rate_bps between 0 and 5000),
  founding_months integer not null default 12 check (founding_months between 1 and 60),
  founding_notice_days integer check (founding_notice_days between 1 and 365),
  offplatform_reporting_days integer check (offplatform_reporting_days between 1 and 365),
  launch_period_ends date,
  payments_live boolean not null default false,   -- false = sandbox only, no money moves
  updated_by uuid references auth.users (id),
  updated_at timestamptz not null default now()
);
insert into public.platform_settings (id) values (true) on conflict do nothing;

-- ── Commission rules, versioned. Never updated in place: a change inserts a new row.
create table public.commission_rules (
  id bigint generated always as identity primary key,
  scope text not null check (scope in ('default', 'partner', 'listing')),
  product_type text check (product_type in ('safari', 'stay', 'day', 'celebration')),
  partner_id uuid references public.partners (id) on delete cascade,
  listing_id uuid references public.listings (id) on delete cascade,
  phase text not null default 'launch' check (phase in ('launch', 'target', 'override')),
  rate_bps integer not null check (rate_bps between 0 and 5000),
  effective_from date not null default current_date,
  effective_to date,
  reason text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  check ((scope = 'default' and product_type is not null and partner_id is null and listing_id is null)
      or (scope = 'partner' and partner_id is not null and listing_id is null and reason is not null)
      or (scope = 'listing' and listing_id is not null and reason is not null))
);
create index commission_rules_lookup on public.commission_rules (scope, product_type, effective_from desc);
create trigger commission_rules_no_update before update or delete on public.commission_rules
  for each row execute function public.audit_immutable();

-- Owner-approved defaults from the masterplan (Section 10.1).
insert into public.commission_rules (scope, product_type, phase, rate_bps, reason) values
  ('default', 'safari', 'launch', 1200, 'Launch rate'), ('default', 'safari', 'target', 1500, 'Target rate'),
  ('default', 'stay', 'launch', 1200, 'Launch rate'), ('default', 'stay', 'target', 1500, 'Target rate'),
  ('default', 'day', 'launch', 1800, 'Launch rate'), ('default', 'day', 'target', 2000, 'Target rate'),
  ('default', 'celebration', 'launch', 1200, 'Launch rate'), ('default', 'celebration', 'target', 1500, 'Target rate');

-- ── Availability ─────────────────────────────────────────────────────────
create table public.availability (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  start_date date not null,
  end_date date,
  seats smallint not null check (seats >= 0),
  price_minor bigint check (price_minor >= 0),          -- overrides the listing price for this date
  pass_through_minor bigint check (pass_through_minor >= 0),
  created_at timestamptz not null default now(),
  unique (listing_id, start_date)
);

-- ── Bookings ─────────────────────────────────────────────────────────────
create type public.booking_status as enum (
  'requested', 'declined', 'awaiting_payment', 'confirmed', 'completed', 'cancelled', 'refunded', 'partially_refunded', 'expired');

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^EAD-[A-Z0-9]{6,10}$'),
  traveller_id uuid not null references auth.users (id) on delete restrict,
  traveller_email citext not null,
  traveller_name text not null check (char_length(traveller_name) between 1 and 120),
  listing_id uuid not null references public.listings (id) on delete restrict,
  listing_title text not null,
  partner_id uuid not null references public.partners (id) on delete restrict,
  availability_id uuid references public.availability (id) on delete set null,
  mode public.booking_mode not null,
  status public.booking_status not null,
  start_date date,
  travellers smallint not null check (travellers between 1 and 100),
  message text check (char_length(message) <= 4000),
  currency char(3) not null,
  -- Locked at booking (masterplan 10.1 rule 2)
  gross_minor bigint not null check (gross_minor >= 0),
  pass_through_minor bigint not null check (pass_through_minor >= 0),
  commissionable_minor bigint not null check (commissionable_minor >= 0),
  commission_rate_bps integer not null,
  commission_rule_id bigint references public.commission_rules (id),
  commission_minor bigint not null check (commission_minor >= 0),
  processing_fee_policy text not null,
  processing_fee_minor bigint not null default 0,
  partner_net_minor bigint not null,
  check (gross_minor = commissionable_minor + pass_through_minor),
  hold_expires_at timestamptz,
  decided_at timestamptz,
  cancelled_at timestamptz,
  completed_at timestamptz,
  is_test boolean not null default true,              -- sandbox payments
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index bookings_traveller_idx on public.bookings (traveller_id, created_at desc);
create index bookings_partner_idx on public.bookings (partner_id, created_at desc);
create trigger bookings_touch before update on public.bookings for each row execute function public.touch_updated_at();
create trigger bookings_audit after insert or update on public.bookings for each row execute function public.audit_row();

create table public.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  label text not null,
  amount_minor bigint not null check (amount_minor >= 0),
  commissionable boolean not null
);

-- ── Payments and refunds ─────────────────────────────────────────────────
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete restrict,
  provider text not null,
  provider_ref text not null,
  status text not null check (status in ('pending', 'succeeded', 'failed', 'cancelled')),
  amount_minor bigint not null check (amount_minor >= 0),
  currency char(3) not null,
  is_test boolean not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_ref)
);
create trigger payments_touch before update on public.payments for each row execute function public.touch_updated_at();

create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete restrict,
  payment_id uuid references public.payments (id),
  amount_minor bigint not null check (amount_minor > 0),
  retained_minor bigint not null check (retained_minor >= 0),   -- cancellation fee the partner keeps
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed')),
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

-- ── Commission ledger (append-only) ──────────────────────────────────────
create table public.commission_entries (
  id bigint generated always as identity primary key,
  booking_id uuid references public.bookings (id) on delete restrict,
  partner_id uuid not null references public.partners (id) on delete restrict,
  kind text not null check (kind in ('accrued', 'invoiced', 'collected', 'reversed', 'disputed', 'offplatform')),
  amount_minor bigint not null,                  -- negative for reversals
  currency char(3) not null,
  rate_bps integer,
  note text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);
create index commission_entries_partner_idx on public.commission_entries (partner_id, created_at desc);
create trigger commission_entries_immutable before update or delete on public.commission_entries
  for each row execute function public.audit_immutable();

create table public.offplatform_reports (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id) on delete restrict,
  enquiry_ref text not null check (char_length(enquiry_ref) <= 120),
  confirmed_on date not null,
  currency char(3) not null,
  gross_minor bigint not null check (gross_minor >= 0),
  pass_through_minor bigint not null default 0 check (pass_through_minor >= 0),
  note text check (char_length(note) <= 2000),
  status text not null default 'reported' check (status in ('reported', 'invoiced', 'disputed', 'flagged')),
  flagged_by_staff boolean not null default false,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id) on delete restrict,
  period_start date not null,
  period_end date not null,
  currency char(3) not null,
  amount_minor bigint not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'paid', 'held')),
  is_test boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── Webhooks and rate limits (server only) ───────────────────────────────
create table public.webhook_events (
  id text primary key,                       -- provider event id: replays are rejected by the primary key
  provider text not null,
  type text not null,
  received_at timestamptz not null default now(),
  payload jsonb not null
);

create table public.rate_limits (
  key text primary key,
  window_start timestamptz not null,
  hits integer not null
);
-- Atomic fixed-window counter. Returns true when the call is allowed.
create or replace function private.hit_rate_limit(k text, max_hits integer, window_seconds integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare h integer;
begin
  insert into public.rate_limits as r (key, window_start, hits) values (k, now(), 1)
  on conflict (key) do update set
    hits = case when r.window_start < now() - make_interval(secs => window_seconds) then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => window_seconds) then now() else r.window_start end
  returning hits into h;
  return h <= max_hits;
end $$;
revoke all on function private.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function private.hit_rate_limit(text, integer, integer) to service_role;
grant usage on schema private to service_role;

-- ── Row-level security ───────────────────────────────────────────────────
alter table public.platform_settings enable row level security;
alter table public.commission_rules enable row level security;
alter table public.availability enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_items enable row level security;
alter table public.payments enable row level security;
alter table public.refunds enable row level security;
alter table public.commission_entries enable row level security;
alter table public.offplatform_reports enable row level security;
alter table public.payouts enable row level security;
alter table public.webhook_events enable row level security;
alter table public.rate_limits enable row level security;

create policy "settings: staff read" on public.platform_settings for select using ((select private.is_staff()));
create policy "rules: staff read" on public.commission_rules for select using ((select private.is_staff()));
create policy "availability: public" on public.availability for select using (
  exists (select 1 from public.listings l where l.id = listing_id and l.status = 'published' and l.deleted_at is null));
create policy "availability: owner" on public.availability for all using (
  exists (select 1 from public.listings l join public.partners p on p.id = l.partner_id where l.id = listing_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.listings l join public.partners p on p.id = l.partner_id where l.id = listing_id and p.owner_id = (select auth.uid())));
create policy "bookings: parties" on public.bookings for select using (
  traveller_id = (select auth.uid()) or (select private.is_staff())
  or exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = (select auth.uid())));
create policy "booking items: parties" on public.booking_items for select using (
  exists (select 1 from public.bookings b where b.id = booking_id));
create policy "payments: parties" on public.payments for select using (
  exists (select 1 from public.bookings b where b.id = booking_id));
create policy "refunds: parties" on public.refunds for select using (
  exists (select 1 from public.bookings b where b.id = booking_id));
create policy "commission: partner or staff" on public.commission_entries for select using (
  (select private.is_staff()) or exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = (select auth.uid())));
create policy "offplatform: partner or staff" on public.offplatform_reports for select using (
  (select private.is_staff()) or exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = (select auth.uid())));
create policy "payouts: partner or staff" on public.payouts for select using (
  (select private.is_staff()) or exists (select 1 from public.partners p where p.id = partner_id and p.owner_id = (select auth.uid())));
-- webhook_events and rate_limits: no policies, so only the service role can touch them.

grant select on public.availability to anon;
grant select, insert, update, delete on public.availability to authenticated;
grant select on public.platform_settings, public.commission_rules, public.bookings, public.booking_items, public.payments,
  public.refunds, public.commission_entries, public.offplatform_reports, public.payouts to authenticated;
revoke insert, update, delete on public.platform_settings, public.commission_rules, public.bookings, public.booking_items,
  public.payments, public.refunds, public.commission_entries, public.offplatform_reports, public.payouts,
  public.webhook_events, public.rate_limits from authenticated, anon;

-- ── Storage ──────────────────────────────────────────────────────────────
-- Private: originals of traveller moments and partner verification evidence.
-- Public: re-encoded, metadata-free derivatives of approved moments and published listings.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('moments-private', 'moments-private', false, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('partner-evidence', 'partner-evidence', false, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('public-media', 'public-media', true, 5242880, array['image/webp', 'image/jpeg'])
on conflict (id) do nothing;

-- API wrapper for the rate limiter; only the service role may call it.
create or replace function public.hit_rate_limit(k text, max_hits integer, window_seconds integer) returns boolean
language sql security definer set search_path = '' as $$ select private.hit_rate_limit(k, max_hits, window_seconds) $$;
revoke all on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
