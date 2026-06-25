-- =============================================================================
-- System admin seed (idempotent)
-- Creates auth user + public.admins row for the Bloom SaaS operator.
-- Safe to re-run: skips insert when email already exists in auth.users.
-- Change the seeded password after first login in production.
-- =============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

do $$
declare
  admin_email    text := 'moonesmezher9@gmail.com';
  admin_password text := 'moonesmezher9@gmail.com';
  admin_user_id  uuid;
begin
  select id into admin_user_id
  from auth.users
  where lower(email) = lower(admin_email)
  limit 1;

  if admin_user_id is null then
    admin_user_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      admin_user_id,
      'authenticated',
      'authenticated',
      admin_email,
      crypt(admin_password, gen_salt('bf')),
      now(),
      now(),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"System Admin"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    insert into auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    ) values (
      gen_random_uuid(),
      admin_user_id,
      format('{"sub":"%s","email":"%s"}', admin_user_id, admin_email)::jsonb,
      'email',
      admin_email,
      now(),
      now(),
      now()
    );
  end if;

  insert into public.admins (id, email, display_name, is_active)
  values (admin_user_id, admin_email, 'System Admin', true)
  on conflict (id) do update set
    email = excluded.email,
    display_name = excluded.display_name,
    is_active = true;
end $$;
