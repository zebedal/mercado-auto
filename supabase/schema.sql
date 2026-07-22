-- CasaPronta initial Supabase schema
-- Run this in the Supabase SQL editor or via Supabase CLI migrations.

create extension if not exists "pgcrypto";

create type public.organization_kind as enum ('landlord', 'agency');
create type public.member_role as enum ('owner', 'admin', 'agent', 'viewer');
create type public.property_status as enum ('draft', 'published', 'paused', 'archived');
create type public.property_kind as enum ('apartment', 'house', 'room', 'studio');
create type public.application_status as enum ('new', 'reviewing', 'visit_requested', 'visit_scheduled', 'visited', 'invited_to_apply', 'application_submitted', 'shortlisted', 'rejected', 'accepted', 'withdrawn');
create type public.application_mode as enum ('interest_first', 'full_application', 'both');
create type public.submission_type as enum ('interest', 'full_application');
create type public.field_kind as enum ('short_text', 'long_text', 'number', 'currency', 'date', 'single_select', 'multi_select', 'boolean', 'file');
create type public.document_kind as enum ('id_document', 'income_proof', 'irs', 'employment_contract', 'guarantor_document', 'other');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind public.organization_kind not null default 'landlord',
  billing_email text,
  stripe_customer_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.member_role not null default 'owner',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  title text not null,
  slug text not null unique,
  status public.property_status not null default 'draft',
  application_mode public.application_mode not null default 'both',
  kind public.property_kind not null default 'apartment',
  typology text not null,
  address_line text,
  locality text not null,
  municipality text,
  district text,
  postal_code text,
  rent_monthly integer not null check (rent_monthly >= 0),
  deposit_months numeric(4, 2) not null default 1 check (deposit_months >= 0),
  available_from date,
  bedrooms smallint check (bedrooms >= 0),
  bathrooms smallint check (bathrooms >= 0),
  area_sqm integer check (area_sqm > 0),
  description text,
  public_notes text,
  required_document_kinds text[] not null default array['other', 'income_proof', 'irs']::text[] check (required_document_kinds <@ array['income_proof', 'irs', 'employment_contract', 'other']::text[]),
  auto_delete_applications_after_days integer not null default 90 check (auto_delete_applications_after_days > 0),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.property_form_fields (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  label text not null,
  help_text text,
  kind public.field_kind not null,
  required boolean not null default true,
  options jsonb not null default '[]'::jsonb,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.rental_applications (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  status public.application_status not null default 'new',
  submission_type public.submission_type not null default 'interest',
  applicant_full_name text not null,
  applicant_email text not null,
  applicant_phone text,
  household_summary text,
  monthly_income integer check (monthly_income >= 0),
  employment_status text,
  has_guarantor boolean,
  desired_move_in_date date,
  message text,
  answers jsonb not null default '{}'::jsonb,
  internal_notes text,
  last_contacted_at timestamptz,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.rental_applications (id) on delete cascade,
  kind public.document_kind not null default 'other',
  label text not null,
  storage_path text not null,
  mime_type text,
  file_size_bytes integer check (file_size_bytes >= 0),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.application_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.rental_applications (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.subscription_plans (
  id text primary key,
  name text not null,
  price_monthly integer not null check (price_monthly >= 0),
  active_property_limit integer,
  application_limit integer,
  stripe_price_id text unique,
  created_at timestamptz not null default now()
);

create table public.organization_subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  plan_id text not null references public.subscription_plans (id),
  stripe_subscription_id text unique,
  status text not null default 'trialing',
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index properties_organization_id_idx on public.properties (organization_id);
create index properties_status_idx on public.properties (status);
create index property_form_fields_property_id_position_idx on public.property_form_fields (property_id, position);
create index rental_applications_property_id_status_idx on public.rental_applications (property_id, status);
create index rental_applications_submitted_at_idx on public.rental_applications (submitted_at desc);
create index application_documents_application_id_idx on public.application_documents (application_id);
create index application_events_application_id_created_at_idx on public.application_events (application_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.properties enable row level security;
alter table public.property_form_fields enable row level security;
alter table public.rental_applications enable row level security;
alter table public.application_documents enable row level security;
alter table public.application_events enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.organization_subscriptions enable row level security;

create or replace function public.is_org_member(target_organization_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members members
    where members.organization_id = target_organization_id
      and members.user_id = auth.uid()
  );
$$;

create policy "profiles are visible to themselves"
on public.profiles for select
using (id = auth.uid());

create policy "profiles can update themselves"
on public.profiles for update
using (id = auth.uid())
with check (id = auth.uid());

create policy "members can view their organizations"
on public.organizations for select
using (public.is_org_member(id));

create policy "members can view organization memberships"
on public.organization_members for select
using (public.is_org_member(organization_id));

create policy "members can manage properties"
on public.properties for all
using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

create policy "public can view published properties"
on public.properties for select
using (status = 'published');

create policy "members can manage property form fields"
on public.property_form_fields for all
using (
  exists (
    select 1 from public.properties properties
    where properties.id = property_id
      and public.is_org_member(properties.organization_id)
  )
)
with check (
  exists (
    select 1 from public.properties properties
    where properties.id = property_id
      and public.is_org_member(properties.organization_id)
  )
);

create policy "public can view published property form fields"
on public.property_form_fields for select
using (
  exists (
    select 1 from public.properties properties
    where properties.id = property_id
      and properties.status = 'published'
  )
);

create policy "public can submit rental applications"
on public.rental_applications for insert
with check (
  exists (
    select 1 from public.properties properties
    where properties.id = property_id
      and properties.status = 'published'
  )
);

create policy "members can view rental applications"
on public.rental_applications for select
using (
  exists (
    select 1 from public.properties properties
    where properties.id = property_id
      and public.is_org_member(properties.organization_id)
  )
);

create policy "members can update rental applications"
on public.rental_applications for update
using (
  exists (
    select 1 from public.properties properties
    where properties.id = property_id
      and public.is_org_member(properties.organization_id)
  )
)
with check (
  exists (
    select 1 from public.properties properties
    where properties.id = property_id
      and public.is_org_member(properties.organization_id)
  )
);

create policy "members can manage application documents"
on public.application_documents for all
using (
  exists (
    select 1
    from public.rental_applications applications
    join public.properties properties on properties.id = applications.property_id
    where applications.id = application_id
      and public.is_org_member(properties.organization_id)
  )
)
with check (
  exists (
    select 1
    from public.rental_applications applications
    join public.properties properties on properties.id = applications.property_id
    where applications.id = application_id
      and public.is_org_member(properties.organization_id)
  )
);

create policy "members can manage application events"
on public.application_events for all
using (
  exists (
    select 1
    from public.rental_applications applications
    join public.properties properties on properties.id = applications.property_id
    where applications.id = application_id
      and public.is_org_member(properties.organization_id)
  )
)
with check (
  exists (
    select 1
    from public.rental_applications applications
    join public.properties properties on properties.id = applications.property_id
    where applications.id = application_id
      and public.is_org_member(properties.organization_id)
  )
);

create policy "plans are public"
on public.subscription_plans for select
using (true);

create policy "members can view organization subscriptions"
on public.organization_subscriptions for select
using (public.is_org_member(organization_id));
