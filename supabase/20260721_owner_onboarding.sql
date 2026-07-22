-- Creates an owner organization for authenticated users on demand.
-- Required before creating the first property from /dashboard/novo-imovel.
-- Safe to run more than once.

create or replace function public.ensure_owner_organization()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  existing_organization_id uuid;
  new_organization_id uuid;
  profile_name text;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.profiles (id, full_name)
  values (current_user_id, 'Proprietário')
  on conflict (id) do nothing;

  select organization_id
  into existing_organization_id
  from public.organization_members
  where user_id = current_user_id
  order by created_at asc
  limit 1;

  if existing_organization_id is not null then
    return existing_organization_id;
  end if;

  select coalesce(nullif(full_name, ''), 'Proprietário')
  into profile_name
  from public.profiles
  where id = current_user_id;

  insert into public.organizations (name, kind)
  values (coalesce(profile_name, 'Proprietário') || ' · CasaPronta', 'landlord')
  returning id into new_organization_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (new_organization_id, current_user_id, 'owner');

  return new_organization_id;
end;
$$;

grant execute on function public.ensure_owner_organization() to authenticated;
