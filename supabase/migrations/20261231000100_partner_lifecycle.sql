-- 2027 master plan 5.3: two more partner statuses and document-expiry reminders. Safe to run twice.
-- ADD VALUE cannot run inside a transaction block with later uses; run this file on its own.
alter type public.verification_status add value if not exists 'verifying' after 'in_review';
alter type public.verification_status add value if not exists 'expired';

-- Remember which expiry reminders were sent, so each document gets one reminder per window.
alter table public.partner_checks add column if not exists expiry_notified_on date;
