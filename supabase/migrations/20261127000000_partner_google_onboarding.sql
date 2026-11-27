begin;

alter table public.referral_partner_profiles
  add column if not exists portal_consent_accepted_at timestamptz;

create or replace function public.referral_complete_google_onboarding(
  p_auth_id uuid, p_name text, p_phone text, p_company text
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
    (id, user_id, partner_code, phone, company_name, payout_details, portal_consent_accepted_at, updated_at)
  values ('PROF-' || gen_random_uuid()::text, account_id, account_id, p_phone, p_company,
    jsonb_build_object('method', 'bank_transfer'), accepted_at, accepted_at)
  on conflict (user_id) do update set phone = excluded.phone, company_name = excluded.company_name,
    portal_consent_accepted_at = excluded.portal_consent_accepted_at, updated_at = excluded.updated_at
  where profile.portal_consent_accepted_at is null;

  if found then
    update public.referral_users set name = p_name where id = account_id;
  end if;

  return true;
end;
$$;

revoke all on function public.referral_complete_google_onboarding(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.referral_complete_google_onboarding(uuid, text, text, text) to service_role;

commit;
