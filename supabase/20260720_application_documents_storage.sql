-- CasaPronta application document storage
-- Run this in the Supabase SQL editor after the initial schema.
-- Uploads are handled server-side by the Next.js API route using SUPABASE_SERVICE_ROLE_KEY.

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'application-documents',
  'application-documents',
  false,
  5242880,
  array[
    'application/pdf',
    'image/png',
    'image/jpeg'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy if not exists "members can read application documents from storage"
on storage.objects for select
to authenticated
using (
  bucket_id = 'application-documents'
  and exists (
    select 1
    from public.application_documents documents
    join public.rental_applications applications on applications.id = documents.application_id
    join public.properties properties on properties.id = applications.property_id
    where documents.storage_path = storage.objects.name
      and public.is_org_member(properties.organization_id)
  )
);

create policy if not exists "members can delete application documents from storage"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'application-documents'
  and exists (
    select 1
    from public.application_documents documents
    join public.rental_applications applications on applications.id = documents.application_id
    join public.properties properties on properties.id = applications.property_id
    where documents.storage_path = storage.objects.name
      and public.is_org_member(properties.organization_id)
  )
);
