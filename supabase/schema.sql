-- ============================================================================
-- Men's Style Blueprint — Supabase Cloud Sync Schema & Row Level Security
-- Run this entire script inside the Supabase SQL Editor (Dashboard -> SQL Editor)
-- ============================================================================

-- 1. Wardrobe State Table (one row per authenticated user)
create table if not exists public.user_wardrobe_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  saved_outfits jsonb not null default '[]'::jsonb,
  closet_items jsonb not null default '[]'::jsonb,
  trips jsonb not null default '[]'::jsonb,
  preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Keep updated_at current automatically on server writes (locked search_path)
create or replace function public.set_user_wardrobe_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_wardrobe_updated_at on public.user_wardrobe_state;
create trigger trg_user_wardrobe_updated_at
  before update on public.user_wardrobe_state
  for each row
  execute function public.set_user_wardrobe_updated_at();

-- Explicit least-privilege Data API grants (authenticated only)
revoke all on table public.user_wardrobe_state from anon;
grant select, insert, update, delete on table public.user_wardrobe_state to authenticated;

-- 2. Strict Row Level Security (RLS) on user_wardrobe_state
alter table public.user_wardrobe_state enable row level security;

drop policy if exists "Users can read own wardrobe state" on public.user_wardrobe_state;
create policy "Users can read own wardrobe state"
  on public.user_wardrobe_state
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own wardrobe state" on public.user_wardrobe_state;
create policy "Users can insert own wardrobe state"
  on public.user_wardrobe_state
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own wardrobe state" on public.user_wardrobe_state;
create policy "Users can update own wardrobe state"
  on public.user_wardrobe_state
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own wardrobe state" on public.user_wardrobe_state;
create policy "Users can delete own wardrobe state"
  on public.user_wardrobe_state
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================================
-- 3. Optional Private Storage Bucket for Closet Garment Thumbnails (<user_id>/*)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('closet-photos', 'closet-photos', false)
on conflict (id) do nothing;

drop policy if exists "Users can read own closet photos" on storage.objects;
create policy "Users can read own closet photos"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'closet-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can upload own closet photos" on storage.objects;
create policy "Users can upload own closet photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'closet-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can update own closet photos" on storage.objects;
create policy "Users can update own closet photos"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'closet-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'closet-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete own closet photos" on storage.objects;
create policy "Users can delete own closet photos"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'closet-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
