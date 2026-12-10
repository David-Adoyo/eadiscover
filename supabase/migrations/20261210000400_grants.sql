-- New Supabase projects don't grant table privileges to the API roles by default.
-- Grant them explicitly; row-level security still decides which rows each role can touch.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.partners, public.listings, public.listing_images, public.moments, public.moment_images, public.reviews to anon;
grant usage on all sequences in schema public to authenticated;
-- The audit log and submissions are never written by signed-in users directly.
revoke insert, update, delete on public.audit_log from authenticated;
revoke insert, delete on public.submissions from authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
