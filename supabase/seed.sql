insert into public.subscription_plans (id, name, price_monthly, active_property_limit, application_limit)
values
  ('free', 'Gratuito', 0, 1, null),
  ('essential', 'Essencial', 900, 3, null),
  ('professional', 'Profissional', 2900, 15, null)
on conflict (id) do update set
  name = excluded.name,
  price_monthly = excluded.price_monthly,
  active_property_limit = excluded.active_property_limit,
  application_limit = excluded.application_limit;

-- Demo rows use fixed UUIDs so UI mock data and SQL examples can stay aligned.
insert into public.organizations (id, name, kind, billing_email)
values
  ('11111111-1111-4111-8111-111111111111', 'Almada Rentals', 'landlord', 'demo@casapronta.pt')
on conflict (id) do update set
  name = excluded.name,
  kind = excluded.kind,
  billing_email = excluded.billing_email;

insert into public.properties (
  id,
  organization_id,
  title,
  slug,
  status,
  application_mode,
  kind,
  typology,
  locality,
  municipality,
  district,
  rent_monthly,
  deposit_months,
  available_from,
  bedrooms,
  bathrooms,
  area_sqm,
  description,
  public_notes,
  published_at
)
values (
  '22222222-2222-4222-8222-222222222222',
  '11111111-1111-4111-8111-111111111111',
  'T2 em Almada',
  't2-almada-cova-da-piedade',
  'published',
  'both',
  'apartment',
  'T2',
  'Cova da Piedade',
  'Almada',
  'Setubal',
  950,
  2,
  '2026-08-01',
  2,
  1,
  78,
  'Apartamento T2 luminoso perto de transportes, comercio e escolas.',
  'Visitas por marcacao. Documentos apagados automaticamente ao fim de 90 dias.',
  now()
)
on conflict (id) do update set
  title = excluded.title,
  slug = excluded.slug,
  status = excluded.status,
  application_mode = excluded.application_mode,
  rent_monthly = excluded.rent_monthly,
  updated_at = now();

insert into public.property_form_fields (id, property_id, label, kind, required, options, position)
values
  ('44444444-4444-4444-8444-444444444441', '22222222-2222-4222-8222-222222222222', 'Contacto', 'short_text', true, '[]', 1),
  ('44444444-4444-4444-8444-444444444442', '22222222-2222-4222-8222-222222222222', 'Agregado', 'short_text', true, '[]', 2),
  ('44444444-4444-4444-8444-444444444443', '22222222-2222-4222-8222-222222222222', 'Rendimento mensal', 'currency', true, '[]', 3),
  ('44444444-4444-4444-8444-444444444444', '22222222-2222-4222-8222-222222222222', 'Fiador', 'boolean', false, '[]', 4),
  ('44444444-4444-4444-8444-444444444445', '22222222-2222-4222-8222-222222222222', 'Disponibilidade para entrada', 'date', true, '[]', 5)
on conflict (id) do update set
  label = excluded.label,
  kind = excluded.kind,
  required = excluded.required,
  options = excluded.options,
  position = excluded.position;

insert into public.rental_applications (
  id,
  property_id,
  status,
  submission_type,
  applicant_full_name,
  applicant_email,
  applicant_phone,
  household_summary,
  monthly_income,
  employment_status,
  has_guarantor,
  desired_move_in_date,
  message,
  answers
)
values
  (
    '33333333-3333-4333-8333-333333333331',
    '22222222-2222-4222-8222-222222222222',
    'visit_scheduled',
    'full_application',
    'Mariana Costa',
    'mariana@example.com',
    '+351 910 000 001',
    'Casal sem filhos',
    2650,
    'Contrato sem termo',
    true,
    '2026-08-01',
    'Disponibilidade para entrada no inicio de agosto.',
    '{"documents_status":"Completo"}'
  ),
  (
    '33333333-3333-4333-8333-333333333332',
    '22222222-2222-4222-8222-222222222222',
    'visit_requested',
    'interest',
    'Rui Fernandes',
    'rui@example.com',
    '+351 910 000 002',
    '1 pessoa',
    1780,
    'Recibos verdes',
    false,
    '2026-07-25',
    'Procura contrato de 12 meses, entrada imediata.',
    '{"documents_status":"Falta IRS"}'
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    '22222222-2222-4222-8222-222222222222',
    'reviewing',
    'full_application',
    'Ines Matos',
    'ines@example.com',
    '+351 910 000 003',
    'Casal + 1 crianca',
    3120,
    'Efetivos',
    true,
    '2026-08-15',
    'Quer visitar ao fim do dia durante a semana.',
    '{"documents_status":"Completo"}'
  )
on conflict (id) do update set
  status = excluded.status,
  submission_type = excluded.submission_type,
  applicant_full_name = excluded.applicant_full_name,
  applicant_email = excluded.applicant_email,
  applicant_phone = excluded.applicant_phone,
  household_summary = excluded.household_summary,
  monthly_income = excluded.monthly_income,
  employment_status = excluded.employment_status,
  has_guarantor = excluded.has_guarantor,
  desired_move_in_date = excluded.desired_move_in_date,
  message = excluded.message,
  answers = excluded.answers,
  updated_at = now();
