-- Supabase security advisor follow-ups for the contact guard and reviews changes.
alter function public.has_contact_details(text) set search_path = '';
alter function public.refuse_contact_details() set search_path = '';
-- Trigger functions run as triggers only; nobody needs to call them over the API.
revoke execute on function public.guard_review() from public, anon, authenticated;
