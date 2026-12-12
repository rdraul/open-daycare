-- Corrective: is_parent_of_post_child(post_id uuid) collided with the
-- post_children.post_id column; in LANGUAGE SQL the unqualified reference
-- resolved to the column (pc.post_id = pc.post_id, always true), so every
-- parent could read every post. Rename the parameter to p_post_id.
-- DROP POLICY first (policy depends on the function), then recreate both.

DROP POLICY IF EXISTS posts_parent_read ON public.posts;
DROP FUNCTION IF EXISTS public.is_parent_of_post_child(uuid);

CREATE FUNCTION public.is_parent_of_post_child(p_post_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.post_children pc JOIN public.parent_children pch ON pch.child_id = pc.child_id WHERE pc.post_id = p_post_id AND pch.parent_id = (SELECT auth.uid())); $$;

REVOKE ALL ON FUNCTION public.is_parent_of_post_child(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_parent_of_post_child(uuid) TO anon, authenticated;

CREATE POLICY "posts_parent_read" ON public.posts
  FOR SELECT TO authenticated
  USING (
    (SELECT public.get_post_author_daycare_id(posts.id)) = (SELECT public.get_current_user_daycare_id())
    AND (
      (SELECT public.is_parent_of_post_child(posts.id))
      OR (SELECT public.is_announcement_visible_to_parent(posts.id))
    )
  );
