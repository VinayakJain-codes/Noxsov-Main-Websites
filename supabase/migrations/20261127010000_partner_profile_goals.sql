begin;

alter table public.referral_partner_profiles
  add column if not exists professional_role text,
  add column if not exists expectations text;

drop function if exists public.referral_complete_google_onboarding(uuid, text, text, text);

create or replace function public.referral_complete_google_onboarding(
  p_auth_id uuid, p_name text, p_phone text, p_company text, p_role text, p_expectations text
) returns boolean language plpgsql set search_path = '' as $$
declare
  account_id text;
  accepted_at timestamptz := clock_timestamp();
begin
  select id into account_id from public.referral_users
  where auth_user_id = p_auth_id and role = 'partner' and status = 'active'
  for update;

  if not found then
    return false;
  end if;

  insert into public.referral_partner_profiles as profile
    (id, user_id, partner_code, phone, company_name, professional_role, expectations, payout_details, portal_consent_accepted_at, updated_at)
  values ('PROF-' || gen_random_uuid()::text, account_id, account_id, p_phone, p_company, p_role, p_expectations,
    jsonb_build_object('method', 'bank_transfer'), accepted_at, accepted_at)
  on conflict (user_id) do update set phone = excluded.phone, company_name = excluded.company_name,
    professional_role = excluded.professional_role, expectations = excluded.expectations,
    portal_consent_accepted_at = coalesce(profile.portal_consent_accepted_at, excluded.portal_consent_accepted_at), updated_at = excluded.updated_at
  where profile.professional_role is null or profile.expectations is null or profile.portal_consent_accepted_at is null;

  if found then
    update public.referral_users set name = p_name where id = account_id;
  end if;

  return true;
end;
$$;

revoke all on function public.referral_complete_google_onboarding(uuid, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.referral_complete_google_onboarding(uuid, text, text, text, text, text) to service_role;

commit;
