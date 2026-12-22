-- Run once in Supabase: SQL Editor -> New query -> paste -> Run
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false,
  kind text not null default 'report',
  report_code text,
  monthly_savings numeric
);

-- No policies are created, so the public anon key cannot read or write this table.
-- Only the server (secret key) can insert.
alter table leads enable row level security;
