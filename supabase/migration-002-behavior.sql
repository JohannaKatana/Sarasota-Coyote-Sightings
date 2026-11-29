-- =====================================================================
-- Migration 002: save "The coyote I saw was:" answers
-- Paste into Supabase → SQL Editor → New query → Run. Safe to run again.
-- =====================================================================

-- 1. A column for the answer (e.g. 'eating', 'pups')
alter table public.sightings
  add column if not exists behavior text
  check (behavior is null or behavior in (
    'walking','resting','eating','following','aggressive_pet',
    'aggressive_person','sick','deceased','heard','pups'
  ));

-- 2. Show it on the public map (same view as before, plus "behavior" at the end)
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
  confirmations,
  behavior
from public.sightings
where status = 'approved';

grant select on public.public_sightings to anon, authenticated;
