-- Corrective migration: the handle_new_user() installed remotely was created
-- WITHOUT SECURITY DEFINER (drift from the duplicated users migrations), so
-- user creation in Auth failed with "Database error creating new user"
-- (trigger could not INSERT into public.users as supabase_auth_admin).
-- The users baseline file already declares SECURITY DEFINER; this aligns remote.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, daycare_id, role, status, full_name)
  VALUES (
    NEW.id,
    (NEW.raw_user_meta_data ->> 'daycare_id')::uuid,
    (NEW.raw_user_meta_data ->> 'role')::public.user_role,
    COALESCE((NEW.raw_user_meta_data ->> 'status')::public.user_status, 'active'),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$;
