-- Posts cluster (reference schema sections 7-12) + post_type enum + RLS.
-- Assumes helpers from 20261210210700: get_current_user_daycare_id(), is_current_user_staff().

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'post_type') THEN
    CREATE TYPE public.post_type AS ENUM ('meal', 'nap', 'activity', 'achievement', 'photo', 'announcement');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  room_id uuid REFERENCES public.rooms (id) ON DELETE SET NULL,
  type public.post_type NOT NULL,
  title text,
  body text NOT NULL,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.post_children (
  post_id uuid NOT NULL REFERENCES public.posts (id) ON DELETE CASCADE,
  child_id uuid NOT NULL REFERENCES public.children (id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, child_id)
);

CREATE TABLE IF NOT EXISTS public.post_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts (id) ON DELETE CASCADE,
  url text NOT NULL,
  width int,
  height int,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts (id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'love',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts (id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.daily_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES public.children (id) ON DELETE CASCADE,
  date date NOT NULL,
  meals_count int NOT NULL DEFAULT 0,
  sleep_minutes int NOT NULL DEFAULT 0,
  activities_count int NOT NULL DEFAULT 0,
  mood text,
  highlight text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (child_id, date)
);

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_summaries ENABLE ROW LEVEL SECURITY;

-- updated_at triggers (set_updated_at() created in the users migration)
DROP TRIGGER IF EXISTS posts_set_updated_at ON public.posts;
CREATE TRIGGER posts_set_updated_at
BEFORE UPDATE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS comments_set_updated_at ON public.comments;
CREATE TRIGGER comments_set_updated_at
BEFORE UPDATE ON public.comments
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS daily_summaries_set_updated_at ON public.daily_summaries;
CREATE TRIGGER daily_summaries_set_updated_at
BEFORE UPDATE ON public.daily_summaries
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS posts_author_id_idx ON public.posts (author_id);
CREATE INDEX IF NOT EXISTS posts_room_id_idx ON public.posts (room_id);
CREATE INDEX IF NOT EXISTS posts_published_at_idx ON public.posts (published_at DESC);
CREATE INDEX IF NOT EXISTS post_children_child_id_idx ON public.post_children (child_id);
CREATE INDEX IF NOT EXISTS post_photos_post_position_idx ON public.post_photos (post_id, position);
CREATE INDEX IF NOT EXISTS reactions_post_id_idx ON public.reactions (post_id);
CREATE INDEX IF NOT EXISTS comments_post_created_idx ON public.comments (post_id, created_at);
CREATE INDEX IF NOT EXISTS daily_summaries_child_id_idx ON public.daily_summaries (child_id);

-- ============ RLS policies ============
-- Shared predicates are inlined per policy (Postgres has no reusable policy fragments).

DO $$
BEGIN
  -- posts: staff reads everything in own daycare
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='posts' AND policyname='posts_staff_read') THEN
    CREATE POLICY "posts_staff_read" ON public.posts
      FOR SELECT TO authenticated
      USING (
        (SELECT public.is_current_user_staff())
        AND (SELECT daycare_id FROM public.users WHERE id = posts.author_id) = (SELECT public.get_current_user_daycare_id())
      );
  END IF;

  -- posts: parents read posts tagged to their children + room/general announcements of own daycare
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='posts' AND policyname='posts_parent_read') THEN
    CREATE POLICY "posts_parent_read" ON public.posts
      FOR SELECT TO authenticated
      USING (
        (SELECT daycare_id FROM public.users WHERE id = posts.author_id) = (SELECT public.get_current_user_daycare_id())
        AND (
          EXISTS (
            SELECT 1 FROM public.post_children pc
            JOIN public.parent_children pch ON pch.child_id = pc.child_id
            WHERE pc.post_id = posts.id AND pch.parent_id = (SELECT auth.uid())
          )
          OR (
            posts.type = 'announcement'
            AND (
              posts.room_id IS NULL
              OR EXISTS (
                SELECT 1 FROM public.parent_children pch
                JOIN public.children c ON c.id = pch.child_id
                WHERE pch.parent_id = (SELECT auth.uid()) AND c.room_id = posts.room_id
              )
            )
          )
        )
      );
  END IF;

  -- posts: only staff, only as themselves
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='posts' AND policyname='posts_staff_insert') THEN
    CREATE POLICY "posts_staff_insert" ON public.posts
      FOR INSERT TO authenticated
      WITH CHECK (
        (SELECT public.is_current_user_staff())
        AND author_id = (SELECT auth.uid())
        AND (SELECT daycare_id FROM public.users WHERE id = author_id) = (SELECT public.get_current_user_daycare_id())
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='posts' AND policyname='posts_staff_update') THEN
    CREATE POLICY "posts_staff_update" ON public.posts
      FOR UPDATE TO authenticated
      USING ((SELECT public.is_current_user_staff()) AND author_id = (SELECT auth.uid()))
      WITH CHECK ((SELECT public.is_current_user_staff()) AND author_id = (SELECT auth.uid()));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='posts' AND policyname='posts_staff_delete') THEN
    CREATE POLICY "posts_staff_delete" ON public.posts
      FOR DELETE TO authenticated
      USING ((SELECT public.is_current_user_staff()) AND author_id = (SELECT auth.uid()));
  END IF;

  -- post_children: read if staff of the daycare or parent linked to the child
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='post_children' AND policyname='post_children_read') THEN
    CREATE POLICY "post_children_read" ON public.post_children
      FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.posts p
          JOIN public.users a ON a.id = p.author_id
          WHERE p.id = post_children.post_id
            AND a.daycare_id = (SELECT public.get_current_user_daycare_id())
            AND (
              (SELECT public.is_current_user_staff())
              OR EXISTS (
                SELECT 1 FROM public.parent_children pch
                WHERE pch.child_id = post_children.child_id AND pch.parent_id = (SELECT auth.uid())
              )
            )
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='post_children' AND policyname='post_children_staff_write') THEN
    CREATE POLICY "post_children_staff_write" ON public.post_children
      FOR ALL TO authenticated
      USING (
        (SELECT public.is_current_user_staff())
        AND EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_children.post_id AND p.author_id = (SELECT auth.uid()))
      )
      WITH CHECK (
        (SELECT public.is_current_user_staff())
        AND EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_children.post_id AND p.author_id = (SELECT auth.uid()))
      );
  END IF;

  -- post_photos: read/write follows its post
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='post_photos' AND policyname='post_photos_read') THEN
    CREATE POLICY "post_photos_read" ON public.post_photos
      FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.posts p
          JOIN public.users a ON a.id = p.author_id
          WHERE p.id = post_photos.post_id AND a.daycare_id = (SELECT public.get_current_user_daycare_id())
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='post_photos' AND policyname='post_photos_staff_write') THEN
    CREATE POLICY "post_photos_staff_write" ON public.post_photos
      FOR ALL TO authenticated
      USING (
        (SELECT public.is_current_user_staff())
        AND EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_photos.post_id AND p.author_id = (SELECT auth.uid()))
      )
      WITH CHECK (
        (SELECT public.is_current_user_staff())
        AND EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_photos.post_id AND p.author_id = (SELECT auth.uid()))
      );
  END IF;

  -- reactions: any daycare member; write only as yourself
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='reactions' AND policyname='reactions_read') THEN
    CREATE POLICY "reactions_read" ON public.reactions
      FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.posts p
          JOIN public.users a ON a.id = p.author_id
          WHERE p.id = reactions.post_id AND a.daycare_id = (SELECT public.get_current_user_daycare_id())
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='reactions' AND policyname='reactions_insert_own') THEN
    CREATE POLICY "reactions_insert_own" ON public.reactions
      FOR INSERT TO authenticated
      WITH CHECK (
        user_id = (SELECT auth.uid())
        AND EXISTS (
          SELECT 1 FROM public.posts p
          JOIN public.users a ON a.id = p.author_id
          WHERE p.id = reactions.post_id AND a.daycare_id = (SELECT public.get_current_user_daycare_id())
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='reactions' AND policyname='reactions_update_own') THEN
    CREATE POLICY "reactions_update_own" ON public.reactions
      FOR UPDATE TO authenticated
      USING (user_id = (SELECT auth.uid()))
      WITH CHECK (user_id = (SELECT auth.uid()));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='reactions' AND policyname='reactions_delete_own') THEN
    CREATE POLICY "reactions_delete_own" ON public.reactions
      FOR DELETE TO authenticated
      USING (user_id = (SELECT auth.uid()));
  END IF;

  -- comments: read in own daycare; insert as yourself; edit/delete own (post author staff may delete)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='comments' AND policyname='comments_read') THEN
    CREATE POLICY "comments_read" ON public.comments
      FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.posts p
          JOIN public.users a ON a.id = p.author_id
          WHERE p.id = comments.post_id AND a.daycare_id = (SELECT public.get_current_user_daycare_id())
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='comments' AND policyname='comments_insert_own') THEN
    CREATE POLICY "comments_insert_own" ON public.comments
      FOR INSERT TO authenticated
      WITH CHECK (
        author_id = (SELECT auth.uid())
        AND EXISTS (
          SELECT 1 FROM public.posts p
          JOIN public.users a ON a.id = p.author_id
          WHERE p.id = comments.post_id AND a.daycare_id = (SELECT public.get_current_user_daycare_id())
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='comments' AND policyname='comments_update_own') THEN
    CREATE POLICY "comments_update_own" ON public.comments
      FOR UPDATE TO authenticated
      USING (author_id = (SELECT auth.uid()))
      WITH CHECK (author_id = (SELECT auth.uid()));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='comments' AND policyname='comments_delete_own') THEN
    CREATE POLICY "comments_delete_own" ON public.comments
      FOR DELETE TO authenticated
      USING (
        author_id = (SELECT auth.uid())
        OR (
          (SELECT public.is_current_user_staff())
          AND EXISTS (SELECT 1 FROM public.posts p WHERE p.id = comments.post_id AND p.author_id = (SELECT auth.uid()))
        )
      );
  END IF;

  -- daily_summaries: staff writes own daycare; parents read their children, staff read daycare
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='daily_summaries' AND policyname='daily_summaries_read') THEN
    CREATE POLICY "daily_summaries_read" ON public.daily_summaries
      FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.children c
          JOIN public.rooms r ON r.id = c.room_id
          WHERE c.id = daily_summaries.child_id
            AND r.daycare_id = (SELECT public.get_current_user_daycare_id())
            AND (
              (SELECT public.is_current_user_staff())
              OR EXISTS (
                SELECT 1 FROM public.parent_children pch
                WHERE pch.child_id = daily_summaries.child_id AND pch.parent_id = (SELECT auth.uid())
              )
            )
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='daily_summaries' AND policyname='daily_summaries_staff_write') THEN
    CREATE POLICY "daily_summaries_staff_write" ON public.daily_summaries
      FOR ALL TO authenticated
      USING (
        (SELECT public.is_current_user_staff())
        AND EXISTS (
          SELECT 1 FROM public.children c
          JOIN public.rooms r ON r.id = c.room_id
          WHERE c.id = daily_summaries.child_id AND r.daycare_id = (SELECT public.get_current_user_daycare_id())
        )
      )
      WITH CHECK (
        (SELECT public.is_current_user_staff())
        AND EXISTS (
          SELECT 1 FROM public.children c
          JOIN public.rooms r ON r.id = c.room_id
          WHERE c.id = daily_summaries.child_id AND r.daycare_id = (SELECT public.get_current_user_daycare_id())
        )
      );
  END IF;
END $$;
