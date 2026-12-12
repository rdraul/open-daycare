-- SPEC 10/11 alignment: relationship_type, room/children fixes, invitations, parent_children, RLS policies

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'relationship_type') THEN
    CREATE TYPE public.relationship_type AS ENUM ('father', 'mother', 'guardian');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'invitation_status') THEN
    CREATE TYPE public.invitation_status AS ENUM ('pending', 'accepted', 'expired', 'cancelled');
  END IF;
END $$;

-- Align children defaults/nullability safely
ALTER TABLE public.children
  ALTER COLUMN allergy_tags SET DEFAULT ARRAY[]::text[],
  ALTER COLUMN photo_consent SET DEFAULT true,
  ALTER COLUMN status SET DEFAULT 'active';

-- RLS policies for rooms
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='rooms' AND policyname='rooms_read_own_daycare'
  ) THEN
    CREATE POLICY "rooms_read_own_daycare" ON public.rooms
      FOR SELECT
      USING (
        EXISTS (
          SELECT 1 FROM public.users u
          WHERE u.id = auth.uid() AND u.daycare_id = rooms.daycare_id
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='rooms' AND policyname='rooms_staff_write'
  ) THEN
    CREATE POLICY "rooms_staff_write" ON public.rooms
      FOR ALL
      USING (
        EXISTS (
          SELECT 1 FROM public.users u
          WHERE u.id = auth.uid() AND u.daycare_id = rooms.daycare_id AND u.role IN ('staff','admin')
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.users u
          WHERE u.id = auth.uid() AND u.daycare_id = rooms.daycare_id AND u.role IN ('staff','admin')
        )
      );
  END IF;
END $$;

-- RLS policies for children
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='children' AND policyname='children_read_own_daycare'
  ) THEN
    CREATE POLICY "children_read_own_daycare" ON public.children
      FOR SELECT
      USING (
        EXISTS (
          SELECT 1
          FROM public.rooms r
          JOIN public.users u ON u.daycare_id = r.daycare_id
          WHERE r.id = children.room_id AND u.id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='children' AND policyname='children_staff_write'
  ) THEN
    CREATE POLICY "children_staff_write" ON public.children
      FOR ALL
      USING (
        EXISTS (
          SELECT 1
          FROM public.rooms r
          JOIN public.users u ON u.daycare_id = r.daycare_id
          WHERE r.id = children.room_id AND u.id = auth.uid() AND u.role IN ('staff','admin')
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1
          FROM public.rooms r
          JOIN public.users u ON u.daycare_id = r.daycare_id
          WHERE r.id = children.room_id AND u.id = auth.uid() AND u.role IN ('staff','admin')
        )
      );
  END IF;
END $$;

-- Invitations table
CREATE TABLE IF NOT EXISTS public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  invited_by uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  relationship public.relationship_type NOT NULL,
  code text NOT NULL UNIQUE,
  status public.invitation_status NOT NULL DEFAULT 'pending',
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.parent_children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  child_id uuid NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  relationship public.relationship_type NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (parent_id, child_id)
);

ALTER TABLE public.parent_children ENABLE ROW LEVEL SECURITY;

-- RLS policies invitations
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='invitations' AND policyname='invitations_read_own_daycare'
  ) THEN
    CREATE POLICY "invitations_read_own_daycare" ON public.invitations
      FOR SELECT
      USING (
        EXISTS (
          SELECT 1
          FROM public.children c
          JOIN public.rooms r ON r.id = c.room_id
          JOIN public.users u ON u.daycare_id = r.daycare_id
          WHERE c.id = invitations.child_id AND u.id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='invitations' AND policyname='invitations_staff_write'
  ) THEN
    CREATE POLICY "invitations_staff_write" ON public.invitations
      FOR ALL
      USING (
        EXISTS (
          SELECT 1
          FROM public.children c
          JOIN public.rooms r ON r.id = c.room_id
          JOIN public.users u ON u.daycare_id = r.daycare_id
          WHERE c.id = invitations.child_id AND u.id = auth.uid() AND u.role IN ('staff','admin')
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1
          FROM public.children c
          JOIN public.rooms r ON r.id = c.room_id
          JOIN public.users u ON u.daycare_id = r.daycare_id
          WHERE c.id = invitations.child_id AND u.id = auth.uid() AND u.role IN ('staff','admin')
        )
      );
  END IF;
END $$;

-- RLS policies parent_children
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='parent_children' AND policyname='parent_children_read_own_daycare'
  ) THEN
    CREATE POLICY "parent_children_read_own_daycare" ON public.parent_children
      FOR SELECT
      USING (
        EXISTS (
          SELECT 1
          FROM public.children c
          JOIN public.rooms r ON r.id = c.room_id
          JOIN public.users u ON u.daycare_id = r.daycare_id
          WHERE c.id = parent_children.child_id AND u.id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='parent_children' AND policyname='parent_children_read_own'
  ) THEN
    CREATE POLICY "parent_children_read_own" ON public.parent_children
      FOR SELECT
      USING (auth.uid() = parent_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='parent_children' AND policyname='parent_children_staff_write'
  ) THEN
    CREATE POLICY "parent_children_staff_write" ON public.parent_children
      FOR ALL
      USING (
        EXISTS (
          SELECT 1
          FROM public.children c
          JOIN public.rooms r ON r.id = c.room_id
          JOIN public.users u ON u.daycare_id = r.daycare_id
          WHERE c.id = parent_children.child_id AND u.id = auth.uid() AND u.role IN ('staff','admin')
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1
          FROM public.children c
          JOIN public.rooms r ON r.id = c.room_id
          JOIN public.users u ON u.daycare_id = r.daycare_id
          WHERE c.id = parent_children.child_id AND u.id = auth.uid() AND u.role IN ('staff','admin')
        )
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS invitations_code_idx ON public.invitations (code);
CREATE INDEX IF NOT EXISTS invitations_child_id_idx ON public.invitations (child_id);
CREATE INDEX IF NOT EXISTS parent_children_child_id_idx ON public.parent_children (child_id);
CREATE INDEX IF NOT EXISTS parent_children_parent_id_idx ON public.parent_children (parent_id);
