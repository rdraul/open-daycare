-- Corrective: posts_parent_read referenced post_children and
-- post_children_read referenced posts, causing "infinite recursion detected
-- in policy" (42P17) on any posts/post_children query.
-- SECURITY DEFINER helpers bypass RLS inside policies, breaking the cycle.

CREATE OR REPLACE FUNCTION public.get_post_author_daycare_id(post_id uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT u.daycare_id FROM public.posts p JOIN public.users u ON u.id = p.author_id WHERE p.id = post_id; $$;

CREATE OR REPLACE FUNCTION public.is_post_author(post_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.author_id = (SELECT auth.uid())); $$;

CREATE OR REPLACE FUNCTION public.is_parent_of_post_child(post_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.post_children pc JOIN public.parent_children pch ON pch.child_id = pc.child_id WHERE pc.post_id = post_id AND pch.parent_id = (SELECT auth.uid())); $$;

CREATE OR REPLACE FUNCTION public.is_announcement_visible_to_parent(post_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.type = 'announcement' AND (p.room_id IS NULL OR EXISTS (SELECT 1 FROM public.parent_children pch JOIN public.children c ON c.id = pch.child_id WHERE pch.parent_id = (SELECT auth.uid()) AND c.room_id = p.room_id))); $$;

DROP POLICY IF EXISTS posts_staff_read ON public.posts;
CREATE POLICY "posts_staff_read" ON public.posts
  FOR SELECT TO authenticated
  USING (
    (SELECT public.is_current_user_staff())
    AND (SELECT public.get_post_author_daycare_id(posts.id)) = (SELECT public.get_current_user_daycare_id())
  );

DROP POLICY IF EXISTS posts_parent_read ON public.posts;
CREATE POLICY "posts_parent_read" ON public.posts
  FOR SELECT TO authenticated
  USING (
    (SELECT public.get_post_author_daycare_id(posts.id)) = (SELECT public.get_current_user_daycare_id())
    AND (
      (SELECT public.is_parent_of_post_child(posts.id))
      OR (SELECT public.is_announcement_visible_to_parent(posts.id))
    )
  );

DROP POLICY IF EXISTS posts_staff_insert ON public.posts;
CREATE POLICY "posts_staff_insert" ON public.posts
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.is_current_user_staff())
    AND author_id = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS post_children_read ON public.post_children;
CREATE POLICY "post_children_read" ON public.post_children
  FOR SELECT TO authenticated
  USING (
    (SELECT public.get_post_author_daycare_id(post_children.post_id)) = (SELECT public.get_current_user_daycare_id())
    AND (
      (SELECT public.is_current_user_staff())
      OR EXISTS (
        SELECT 1 FROM public.parent_children pch
        WHERE pch.child_id = post_children.child_id AND pch.parent_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS post_children_staff_write ON public.post_children;
CREATE POLICY "post_children_staff_write" ON public.post_children
  FOR ALL TO authenticated
  USING (
    (SELECT public.is_current_user_staff())
    AND (SELECT public.is_post_author(post_children.post_id))
  )
  WITH CHECK (
    (SELECT public.is_current_user_staff())
    AND (SELECT public.is_post_author(post_children.post_id))
  );

DROP POLICY IF EXISTS post_photos_read ON public.post_photos;
CREATE POLICY "post_photos_read" ON public.post_photos
  FOR SELECT TO authenticated
  USING (
    (SELECT public.get_post_author_daycare_id(post_photos.post_id)) = (SELECT public.get_current_user_daycare_id())
  );

DROP POLICY IF EXISTS post_photos_staff_write ON public.post_photos;
CREATE POLICY "post_photos_staff_write" ON public.post_photos
  FOR ALL TO authenticated
  USING (
    (SELECT public.is_current_user_staff())
    AND (SELECT public.is_post_author(post_photos.post_id))
  )
  WITH CHECK (
    (SELECT public.is_current_user_staff())
    AND (SELECT public.is_post_author(post_photos.post_id))
  );
