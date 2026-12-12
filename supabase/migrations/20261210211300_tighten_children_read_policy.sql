-- Corrective: children_read_own_daycare let ANY daycare member (including
-- parents) read every child's row (full_name, allergy_tags, medical_notes).
-- Restrict reads to staff/admin of the daycare, or a parent linked to that
-- specific child. SECURITY DEFINER helper avoids recursion via
-- parent_children policies (which themselves reference children).

CREATE OR REPLACE FUNCTION public.is_linked_parent(p_child_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.parent_children pc WHERE pc.child_id = p_child_id AND pc.parent_id = (SELECT auth.uid())); $$;

REVOKE ALL ON FUNCTION public.is_linked_parent(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_linked_parent(uuid) TO anon, authenticated;

DROP POLICY IF EXISTS children_read_own_daycare ON public.children;

CREATE POLICY "children_read_staff" ON public.children
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.rooms r
      JOIN public.users u ON u.daycare_id = r.daycare_id
      WHERE r.id = children.room_id AND u.id = (SELECT auth.uid()) AND u.role IN ('staff', 'admin')
    )
  );

CREATE POLICY "children_read_linked_parent" ON public.children
  FOR SELECT TO authenticated
  USING ((SELECT public.is_linked_parent(children.id)));
