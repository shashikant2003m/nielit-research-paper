-- Run in Supabase: SQL Editor > New query > paste > Run
-- Safe to run again at any time.

create table if not exists researchers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  designation text not null,
  email text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists researchers_email_unique
  on researchers (lower(email));

create table if not exists papers (
  id uuid primary key default gen_random_uuid(),
  researcher_id uuid not null references researchers(id) on delete cascade,
  title text not null,
  journal text,
  authors text,
  published_date text,
  pages text,
  url text,
  created_at timestamptz not null default now()
);

create index if not exists papers_researcher_idx on papers (researcher_id);

alter table researchers enable row level security;
alter table papers enable row level security;

-- Remove the old open-to-everyone access (if you created it earlier)
drop policy if exists "anon full access researchers" on researchers;
drop policy if exists "anon full access papers" on papers;
revoke all on public.researchers from anon;
revoke all on public.papers from anon;

-- Only signed-in users whose role is "admin" can touch the data
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.researchers to authenticated;
grant select, insert, update, delete on public.papers to authenticated;

drop policy if exists "admin full access researchers" on researchers;
drop policy if exists "admin full access papers" on papers;

create policy "admin full access researchers" on researchers
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "admin full access papers" on papers
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

notify pgrst, 'reload schema';
