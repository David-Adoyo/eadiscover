-- Enquiry workflow for trip requests and other submissions (masterplan v2, section 10.3).
-- Adds a status, an assignee and private internal notes. Notes are staff-only: no policies are
-- created for travellers or partners, and the site reads and writes them with the server key.

alter table public.submissions
  add column if not exists status text not null default 'new'
    check (status in ('new', 'under_review', 'awaiting_customer', 'preparing_proposal', 'proposal_sent', 'converted', 'closed')),
  add column if not exists assigned_to uuid references auth.users (id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();

-- Anything already marked handled counts as closed.
update public.submissions set status = 'closed' where handled_at is not null and status = 'new';

create index if not exists submissions_status_idx on public.submissions (status, created_at desc);

drop trigger if exists submissions_touch on public.submissions;
create trigger submissions_touch before update on public.submissions for each row execute function public.touch_updated_at();

create table if not exists public.submission_notes (
  id bigint generated always as identity primary key,
  submission_id bigint not null references public.submissions (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists submission_notes_sub_idx on public.submission_notes (submission_id, created_at);
alter table public.submission_notes enable row level security;
revoke all on public.submission_notes from anon, authenticated;
