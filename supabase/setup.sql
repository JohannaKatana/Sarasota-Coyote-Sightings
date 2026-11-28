-- =====================================================================
-- Sarasota Coyote Sightings: database setup
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run again; it only creates what is missing.
--
-- BEFORE RUNNING: change the email on the last line to your own.
-- That email becomes the site's admin (the person who approves reports).
-- =====================================================================

-- 1. The sightings table ------------------------------------------------
create table if not exists public.sightings (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  seen_at       timestamptz not null,
  lat           double precision not null check (lat between 24 and 31.5),
  lng           double precision not null check (lng between -88 and -79.5),
  neighborhood  text check (char_length(neighborhood) <= 120),
  type          text not null check (type in ('sighting','bold','pet','sick','dead')),
  count         text not null check (count in ('1','2','3+','Not sure')),
  notes         text check (char_length(notes) <= 2000),
  photo_url     text,
  anonymous     boolean not null default true,
  reporter_name text check (char_length(reporter_name) <= 60),
  email         text check (char_length(email) <= 200),
  status        text not null default 'pending' check (status in ('pending','approved','rejected')),
  confirmations integer not null default 0,
  reviewed_at   timestamptz
);

create index if not exists sightings_status_seen_idx on public.sightings (status, seen_at desc);

-- 2. Admins (people allowed to approve reports) ---------------------------
create table if not exists public.admins (
  email text primary key
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 3. Security rules -------------------------------------------------------
alter table public.sightings enable row level security;
alter table public.admins enable row level security;

-- Table permissions (the rules below still decide which rows each person can touch).
grant usage on schema public to anon, authenticated;
grant insert on public.sightings to anon, authenticated;
grant select, update, delete on public.sightings to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Anyone can submit a report, but it always starts as "pending".
drop policy if exists "Anyone can submit a pending report" on public.sightings;
create policy "Anyone can submit a pending report"
  on public.sightings for insert
  to anon, authenticated
  with check (status = 'pending' and confirmations = 0 and reviewed_at is null);

-- Only admins can read the full table (exact locations, emails) and change it.
drop policy if exists "Admins can read all reports" on public.sightings;
create policy "Admins can read all reports"
  on public.sightings for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update reports" on public.sightings;
create policy "Admins can update reports"
  on public.sightings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete reports" on public.sightings;
create policy "Admins can delete reports"
  on public.sightings for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can see the admin list" on public.admins;
create policy "Admins can see the admin list"
  on public.admins for select
  to authenticated
  using (public.is_admin());

-- 4. What the public sees -------------------------------------------------
-- Only approved reports, locations rounded to about a block,
-- no emails, and no names for anonymous reports.
create or replace view public.public_sightings as
select
  id,
  created_at,
  seen_at,
  round(lat::numeric, 3)::double precision as lat,
  round(lng::numeric, 3)::double precision as lng,
  neighborhood,
  type,
  count,
  notes,
  photo_url,
  anonymous,
  case when anonymous then null else reporter_name end as reporter_name,
  confirmations
from public.sightings
where status = 'approved';

grant select on public.public_sightings to anon, authenticated;

-- 5. "I saw it too" -------------------------------------------------------
create or replace function public.confirm_sighting(sighting_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.sightings
  set confirmations = confirmations + 1
  where id = sighting_id and status = 'approved';
$$;

grant execute on function public.confirm_sighting(uuid) to anon, authenticated;

-- 6. Photo storage --------------------------------------------------------
-- A public bucket for photos (JPEG only, 5 MB max).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sighting-photos', 'sighting-photos', true, 5242880, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "Anyone can upload a sighting photo" on storage.objects;
create policy "Anyone can upload a sighting photo"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'sighting-photos');

drop policy if exists "Admins can delete sighting photos" on storage.objects;
create policy "Admins can delete sighting photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'sighting-photos' and public.is_admin());

-- 7. Make yourself the admin ---------------------------------------------
-- CHANGE THIS EMAIL to the one you'll use to sign in to /admin.
insert into public.admins (email) values ('YOUR-EMAIL@example.com')
on conflict (email) do nothing;
