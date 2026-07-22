-- CasaPronta application documents storage
-- Private bucket for sensitive candidate documents such as payslips, IRS and Banco de Portugal responsibility map.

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

drop policy if exists "members can read application documents from storage" on storage.objects;
create policy "members can read application documents from storage"
on storage.objects for select
to authenticated
using (
  bucket_id = 'application-documents'
  and exists (
    select 1
    from public.rental_applications applications
    join public.properties properties on properties.id = applications.property_id
    where properties.id::text = (storage.foldername(name))[1]
      and applications.id::text = (storage.foldername(name))[2]
      and public.is_org_member(properties.organization_id)
  )
);

drop policy if exists "members can delete application documents from storage" on storage.objects;
create policy "members can delete application documents from storage"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'application-documents'
  and exists (
    select 1
    from public.rental_applications applications
    join public.properties properties on properties.id = applications.property_id
    where properties.id::text = (storage.foldername(name))[1]
      and applications.id::text = (storage.foldername(name))[2]
      and public.is_org_member(properties.organization_id)
  )
);
