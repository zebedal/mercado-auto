-- CasaPronta property images
-- Run this in the Supabase SQL editor after creating the property-images bucket.

create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  storage_path text not null unique,
  alt_text text,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists property_images_property_id_position_idx
on public.property_images (property_id, position);

alter table public.property_images enable row level security;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'property-images',
  'property-images',
  true,
  5242880,
  array[
    'image/png',
    'image/jpeg',
    'image/webp'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "members can manage property images" on public.property_images;
create policy "members can manage property images"
on public.property_images for all
to authenticated
using (
  exists (
    select 1
    from public.properties properties
    where properties.id = property_id
      and public.is_org_member(properties.organization_id)
  )
)
with check (
  exists (
    select 1
    from public.properties properties
    where properties.id = property_id
      and public.is_org_member(properties.organization_id)
  )
);

drop policy if exists "public can view published property images" on public.property_images;
create policy "public can view published property images"
on public.property_images for select
to anon, authenticated
using (
  exists (
    select 1
    from public.properties properties
    where properties.id = property_id
      and properties.status = 'published'
  )
);

drop policy if exists "public can read property images from storage" on storage.objects;
create policy "public can read property images from storage"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'property-images');

drop policy if exists "members can upload property images to storage" on storage.objects;
create policy "members can upload property images to storage"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'property-images'
  and exists (
    select 1
    from public.properties properties
    where properties.id::text = (storage.foldername(name))[1]
      and public.is_org_member(properties.organization_id)
  )
);

drop policy if exists "members can update property images in storage" on storage.objects;
create policy "members can update property images in storage"
on storage.objects for update
to authenticated
using (
  bucket_id = 'property-images'
  and exists (
    select 1
    from public.properties properties
    where properties.id::text = (storage.foldername(name))[1]
      and public.is_org_member(properties.organization_id)
  )
)
with check (
  bucket_id = 'property-images'
  and exists (
    select 1
    from public.properties properties
    where properties.id::text = (storage.foldername(name))[1]
      and public.is_org_member(properties.organization_id)
  )
);

drop policy if exists "members can delete property images from storage" on storage.objects;
create policy "members can delete property images from storage"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'property-images'
  and exists (
    select 1
    from public.properties properties
    where properties.id::text = (storage.foldername(name))[1]
      and public.is_org_member(properties.organization_id)
  )
);
