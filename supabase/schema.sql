-- Run once in Supabase: SQL Editor -> New query -> paste -> Run
create table if not exists public.cards (
  slug        text primary key,
  template    text not null default 'minimal',
  data        jsonb not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
-- Only the server (service_role key) can read and write. No public access.
alter table public.cards enable row level security;

-- Newer Supabase projects do not grant table access automatically.
-- The server uses the service_role key, so it needs these rights.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.cards to service_role;
