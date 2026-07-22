-- CasaPronta duplicate application guard
-- Prevent repeated applications for the same property using the same email.
-- If this fails because of existing duplicates in development data, remove/merge duplicates first and rerun.

create unique index if not exists rental_applications_property_email_unique_idx
on public.rental_applications (property_id, lower(applicant_email));
