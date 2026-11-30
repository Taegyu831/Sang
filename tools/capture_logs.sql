-- One row per capture attempt, finished or not (dist/attempt-log.js): why a face could not be
-- measured. Numbers and short codes only. Only the Vercel function (service key) can write.
create table if not exists public.capture_logs (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  screen      text not null check (screen in ('pc', 'm')),
  outcome     text not null check (outcome in ('done', 'left', 'error')),
  data        jsonb not null,
  app_version text not null default ''
);
alter table public.capture_logs enable row level security;
-- no policies on purpose: the anon and authenticated roles get nothing
