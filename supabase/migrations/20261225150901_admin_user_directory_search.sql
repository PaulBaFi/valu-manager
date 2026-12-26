CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS email_confirmed_at timestamptz;

UPDATE public.profiles AS p
SET email = u.email,
    email_confirmed_at = u.email_confirmed_at
FROM auth.users AS u
WHERE u.id = p.id
  AND (
    p.email IS DISTINCT FROM u.email
    OR p.email_confirmed_at IS DISTINCT FROM u.email_confirmed_at
  );

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS search_text text
  GENERATED ALWAYS AS (
    lower(
      coalesce(first_name, '') || ' ' ||
      coalesce(last_name, '') || ' ' ||
      coalesce(email, '') || ' ' ||
      coalesce(phone, '')
    )
  ) STORED;

CREATE INDEX IF NOT EXISTS profiles_search_text_trgm_idx
  ON public.profiles
  USING gin (search_text extensions.gin_trgm_ops);

CREATE INDEX IF NOT EXISTS profiles_created_at_desc_idx
  ON public.profiles (created_at DESC);

CREATE INDEX IF NOT EXISTS profiles_is_active_created_at_idx
  ON public.profiles (is_active, created_at DESC);

CREATE INDEX IF NOT EXISTS profiles_email_confirmed_created_at_idx
  ON public.profiles (email_confirmed_at, created_at DESC);

CREATE INDEX IF NOT EXISTS user_roles_role_user_idx
  ON public.user_roles (role_id, user_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  customer_role uuid;
BEGIN
  INSERT INTO public.profiles (
    id, first_name, last_name, phone, email, email_confirmed_at
  )
  VALUES (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    new.phone,
    new.email,
    new.email_confirmed_at
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email,
      email_confirmed_at = EXCLUDED.email_confirmed_at;

  SELECT id INTO customer_role
  FROM public.roles
  WHERE code = 'customer';

  IF customer_role IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role_id)
    VALUES (new.id, customer_role)
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN new;
END;
$function$;

CREATE OR REPLACE FUNCTION private.sync_auth_user_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  UPDATE public.profiles
  SET email = new.email,
      email_confirmed_at = new.email_confirmed_at
  WHERE id = new.id;

  RETURN new;
END;
$function$;

DROP TRIGGER IF EXISTS on_auth_user_email_updated ON auth.users;

CREATE TRIGGER on_auth_user_email_updated
AFTER UPDATE OF email, email_confirmed_at
ON auth.users
FOR EACH ROW
WHEN (
  old.email IS DISTINCT FROM new.email
  OR old.email_confirmed_at IS DISTINCT FROM new.email_confirmed_at
)
EXECUTE FUNCTION private.sync_auth_user_email();

CREATE OR REPLACE FUNCTION private.prevent_profile_auth_fields_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated')
     AND (
       old.email IS DISTINCT FROM new.email
       OR old.email_confirmed_at IS DISTINCT FROM new.email_confirmed_at
     )
  THEN
    RAISE EXCEPTION 'El correo y su verificación solo pueden modificarse mediante Supabase Auth.'
      USING ERRCODE = '42501';
  END IF;

  RETURN new;
END;
$function$;

DROP TRIGGER IF EXISTS profiles_protect_auth_fields ON public.profiles;

CREATE TRIGGER profiles_protect_auth_fields
BEFORE UPDATE OF email, email_confirmed_at
ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION private.prevent_profile_auth_fields_update();
