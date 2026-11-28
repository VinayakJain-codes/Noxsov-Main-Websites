begin;

create or replace function public.referral_register_google_partner(
  p_auth_id uuid, p_email text, p_name text, p_phone text, p_company text, p_role text, p_expectations text
) returns boolean language plpgsql set search_path = '' as $$
declare
  partner_email text := lower(trim(p_email));
begin
  -- Serialize with administrator-created accounts for the same email.
  perform pg_advisory_xact_lock(hashtextextended('referral-user:' || partner_email, 0));

  if not exists (select 1 from public.referral_users where auth_user_id = p_auth_id) then
    if exists (select 1 from public.referral_users where lower(trim(email)) = partner_email) then
      return false;
    end if;

    insert into public.referral_users (id, auth_user_id, name, email, role, status)
    values ('PTR-' || gen_random_uuid()::text, p_auth_id, p_name, partner_email, 'partner', 'active')
    on conflict (auth_user_id) do nothing;
  end if;

  return public.referral_complete_google_onboarding(p_auth_id, p_name, p_phone, p_company, p_role, p_expectations);
end;
$$;

revoke all on function public.referral_register_google_partner(uuid, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.referral_register_google_partner(uuid, text, text, text, text, text, text) to service_role;

commit;
