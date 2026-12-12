-- Invitation activation flow.
-- get_invitation_preview: lets the activate-account page validate a code and
-- prefill kid/room/email without staff RLS access (code is the secret).
-- accept_invitation: atomically marks the invitation accepted, links
-- parent_children and activates the parent profile. SECURITY DEFINER so it
-- works before email confirmation (no session yet). The caller must know the
-- code AND own an auth user whose email matches the invitation.

CREATE OR REPLACE FUNCTION public.get_invitation_preview(p_code text)
RETURNS TABLE (
  full_name text,
  email text,
  relationship public.relationship_type,
  child_name text,
  room_name text,
  daycare_id uuid,
  status public.invitation_status,
  expires_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT i.full_name, i.email, i.relationship, c.full_name, r.name, r.daycare_id, i.status, i.expires_at
  FROM public.invitations i
  JOIN public.children c ON c.id = i.child_id
  JOIN public.rooms r ON r.id = c.room_id
  WHERE i.code = upper(trim(p_code));
$$;

REVOKE ALL ON FUNCTION public.get_invitation_preview(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_invitation_preview(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.accept_invitation(p_code text, p_user_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  inv public.invitations%ROWTYPE;
  child_daycare uuid;
  auth_email text;
BEGIN
  SELECT * INTO inv FROM public.invitations WHERE code = upper(trim(p_code));
  IF NOT FOUND THEN RAISE EXCEPTION 'invalid_code'; END IF;
  IF inv.status = 'accepted' THEN RAISE EXCEPTION 'already_accepted'; END IF;
  IF inv.status <> 'pending' THEN RAISE EXCEPTION 'invitation_not_pending'; END IF;
  IF inv.expires_at < now() THEN
    UPDATE public.invitations SET status = 'expired' WHERE id = inv.id;
    RAISE EXCEPTION 'expired_code';
  END IF;

  SELECT email INTO auth_email FROM auth.users WHERE id = p_user_id;
  IF NOT FOUND OR lower(auth_email) <> lower(inv.email) THEN
    RAISE EXCEPTION 'user_mismatch';
  END IF;

  SELECT r.daycare_id INTO child_daycare
  FROM public.children c
  JOIN public.rooms r ON r.id = c.room_id
  WHERE c.id = inv.child_id;
  IF child_daycare IS NULL THEN RAISE EXCEPTION 'child_without_room'; END IF;

  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = p_user_id AND daycare_id = child_daycare) THEN
    RAISE EXCEPTION 'profile_daycare_mismatch';
  END IF;

  UPDATE public.users SET status = 'active' WHERE id = p_user_id;

  INSERT INTO public.parent_children (parent_id, child_id, relationship)
  VALUES (p_user_id, inv.child_id, inv.relationship)
  ON CONFLICT (parent_id, child_id) DO NOTHING;

  UPDATE public.invitations SET status = 'accepted', accepted_at = now() WHERE id = inv.id;

  RETURN 'accepted';
END;
$$;

REVOKE ALL ON FUNCTION public.accept_invitation(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_invitation(text, uuid) TO anon, authenticated;
