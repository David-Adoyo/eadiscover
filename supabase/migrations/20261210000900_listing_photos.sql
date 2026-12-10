-- Partner trip photos: [{ path, w, h, alt }] in the public-media bucket under listings/{listing_id}/.
alter table public.listings
  add column if not exists photos jsonb not null default '[]'::jsonb,
  add constraint listings_photos_array check (jsonb_typeof(photos) = 'array' and jsonb_array_length(photos) <= 12);
