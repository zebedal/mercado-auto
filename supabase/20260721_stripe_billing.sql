-- CasaPronta Stripe billing setup
-- Run after creating Stripe Products/Prices. Replace the placeholders with real Stripe Price IDs.

insert into public.subscription_plans (id, name, price_monthly, active_property_limit, application_limit, stripe_price_id)
values
  ('free', 'Gratuito', 0, 1, null, null),
  ('essential', 'Essencial', 900, 3, null, 'price_REPLACE_ESSENTIAL'),
  ('professional', 'Profissional', 2900, 15, null, 'price_REPLACE_PROFESSIONAL')
on conflict (id) do update set
  name = excluded.name,
  price_monthly = excluded.price_monthly,
  active_property_limit = excluded.active_property_limit,
  application_limit = excluded.application_limit,
  stripe_price_id = excluded.stripe_price_id;

create index if not exists organization_subscriptions_organization_id_idx
on public.organization_subscriptions (organization_id);

create index if not exists organization_subscriptions_status_idx
on public.organization_subscriptions (status);
