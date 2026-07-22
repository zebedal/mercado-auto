-- CasaPronta property-level requested application documents

alter table public.properties
add column if not exists required_document_kinds text[] not null default array['other', 'income_proof', 'irs']::text[];

alter table public.properties
drop constraint if exists properties_required_document_kinds_allowed;

alter table public.properties
add constraint properties_required_document_kinds_allowed
check (
  required_document_kinds <@ array['income_proof', 'irs', 'employment_contract', 'other']::text[]
);

update public.properties
set required_document_kinds = array['other', 'income_proof', 'irs']::text[]
where required_document_kinds is null;
