CREATE TABLE public.children (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id uuid REFERENCES public.rooms (id) ON DELETE SET NULL,
    full_name text NOT NULL,
    birth_date date,
    enrolled_at date,
    medical_notes text,
    allergy_tags text[] DEFAULT ARRAY[]::text[],
    photo_consent boolean DEFAULT true,
    status public.child_status DEFAULT 'active',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
