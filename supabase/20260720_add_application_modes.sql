-- Add flexible interest/full-application flows to existing CasaPronta databases.

alter type public.application_status add value if not exists 'visit_requested';
alter type public.application_status add value if not exists 'visited';
alter type public.application_status add value if not exists 'invited_to_apply';
alter type public.application_status add value if not exists 'application_submitted';

do $$
begin
  create type public.application_mode as enum ('interest_first', 'full_application', 'both');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.submission_type as enum ('interest', 'full_application');
exception
  when duplicate_object then null;
end $$;

alter table public.properties
  add column if not exists application_mode public.application_mode not null default 'both';

alter table public.rental_applications
  add column if not exists submission_type public.submission_type not null default 'interest';

update public.properties
set application_mode = 'both'
where application_mode is null;

update public.rental_applications
set submission_type = case
  when monthly_income is not null or has_guarantor is not null then 'full_application'::public.submission_type
  else 'interest'::public.submission_type
end
where submission_type is null;
