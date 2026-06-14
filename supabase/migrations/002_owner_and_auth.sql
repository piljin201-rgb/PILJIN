-- ============================================================
-- v2 migration: owner registration + auth-ready policies
-- Run in Supabase Dashboard → SQL Editor → New query
-- ============================================================

-- 1. Add owner column to bars (nullable — existing seed bars stay public)
alter table public.bars add column if not exists owner_id uuid;

-- 2. Allow anyone to register a new bar (MVP). Tighten later when auth required.
drop policy if exists "anon insert bars" on public.bars;
create policy "anon insert bars" on public.bars for insert with check (true);

-- 3. Allow bar owner (or anyone in MVP) to update their bar.
drop policy if exists "anon update bars" on public.bars;
create policy "anon update bars" on public.bars for update using (true);
