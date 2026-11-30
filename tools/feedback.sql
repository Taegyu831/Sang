-- Answers of the short survey (dist/poll.js): codes only. Only the Vercel function can write.
create table if not exists public.feedback (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  screen      text not null check (screen in ('pc', 'm')),
  feel        text,
  good        text,
  worst       text,
  app_version text not null default ''
);
alter table public.feedback enable row level security;
-- no policies on purpose: the anon and authenticated roles get nothing
