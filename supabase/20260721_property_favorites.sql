-- CasaPronta property favorites
-- Run this in the Supabase SQL editor after the initial schema.
-- Favorites are written server-side through /api/property-favorites using SUPABASE_SERVICE_ROLE_KEY.

create table if not exists public.property_favorites (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  visitor_id uuid not null,
  created_at timestamptz not null default now(),
  unique (property_id, visitor_id)
);

create index if not exists property_favorites_property_id_idx
on public.property_favorites (property_id);

create index if not exists property_favorites_visitor_id_idx
on public.property_favorites (visitor_id);

alter table public.property_favorites enable row level security;

drop policy if exists "members can view favorites for their properties" on public.property_favorites;
create policy "members can view favorites for their properties"
on public.property_favorites for select
to authenticated
using (
  exists (
    select 1
    from public.properties properties
    where properties.id = property_id
      and public.is_org_member(properties.organization_id)
  )
);

-- Refresh PostgREST schema cache after creating the table.
notify pgrst, 'reload schema';
