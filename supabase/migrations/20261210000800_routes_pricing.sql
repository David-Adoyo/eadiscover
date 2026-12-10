-- Partner trip routes and seasonal / group-size pricing.
alter table public.listings
  add column if not exists itinerary jsonb not null default '[]'::jsonb,
  add column if not exists places text[] not null default '{}',
  add column if not exists price_tiers jsonb not null default '[]'::jsonb,
  add column if not exists price_excludes text,
  add column if not exists departure_point text,
  add column if not exists duration_days smallint;

alter table public.listings
  add constraint listings_itinerary_array check (jsonb_typeof(itinerary) = 'array' and jsonb_array_length(itinerary) <= 60),
  add constraint listings_tiers_array check (jsonb_typeof(price_tiers) = 'array' and jsonb_array_length(price_tiers) <= 24),
  add constraint listings_places_len check (cardinality(places) <= 40),
  add constraint listings_duration_days check (duration_days is null or duration_days between 1 and 60);

create index if not exists listings_places_gin on public.listings using gin (places);
create index if not exists listings_public_idx on public.listings (status, market) where deleted_at is null and is_demo = false;
