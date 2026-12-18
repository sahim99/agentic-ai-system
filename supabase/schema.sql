-- Run only in a dedicated project. No public reads or writes.
create table if not exists public.agent_runs (
  id uuid primary key,
  prompt text not null,
  answer text not null,
  steps jsonb not null default '[]'::jsonb,
  sources jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.agent_runs enable row level security;
revoke all on public.agent_runs from anon, authenticated;
