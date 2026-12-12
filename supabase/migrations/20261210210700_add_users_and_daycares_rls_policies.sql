-- RLS policies for users and daycares + SECURITY DEFINER helpers.
-- Helpers avoid recursive policies on public.users (a policy on users
-- that queries users would loop; SECURITY DEFINER runs as owner).

CREATE OR REPLACE FUNCTION public.get_current_user_daycare_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT daycare_id FROM public.users WHERE id = (SELECT auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.is_current_user_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(
    (SELECT role IN ('staff', 'admin') FROM public.users WHERE id = (SELECT auth.uid())),
    false
  );
$$;

-- users: read own profile or profiles in the same daycare
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='users' AND policyname='users_read_own_daycare'
  ) THEN
    CREATE POLICY "users_read_own_daycare" ON public.users
      FOR SELECT
      TO authenticated
      USING (
        (SELECT auth.uid()) = id
        OR daycare_id = (SELECT public.get_current_user_daycare_id())
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='users' AND policyname='users_update_own'
  ) THEN
    CREATE POLICY "users_update_own" ON public.users
      FOR UPDATE
      TO authenticated
      USING ((SELECT auth.uid()) = id)
      WITH CHECK ((SELECT auth.uid()) = id);
  END IF;
END $$;

-- Column-level UPDATE grant: users can only edit profile fields,
-- never role/daycare_id/status (prevents privilege escalation via API).
REVOKE UPDATE ON public.users FROM anon, authenticated;
GRANT UPDATE (full_name, avatar_url, notify_on_post, daily_summary_enabled)
  ON public.users TO authenticated;

-- daycares: read only your own daycare
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='daycares' AND policyname='daycares_read_own'
  ) THEN
    CREATE POLICY "daycares_read_own" ON public.daycares
      FOR SELECT
      TO authenticated
      USING (id = (SELECT public.get_current_user_daycare_id()));
  END IF;
END $$;
