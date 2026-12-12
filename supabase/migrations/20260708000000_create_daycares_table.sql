-- Baseline matching the live Supabase schema (reference: 07-DB-Schema, section 1).
-- NOTE: an earlier draft added address/updated_at, extra seeds and a public-read
-- policy that were never applied remotely; this file was aligned to the remote
-- truth (id, name, created_at) instead of applying that draft.
CREATE TABLE IF NOT EXISTS public.daycares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.daycares ENABLE ROW LEVEL SECURITY;

INSERT INTO public.daycares (name)
SELECT 'Guarderia Sala Soles'
WHERE NOT EXISTS (SELECT 1 FROM public.daycares WHERE name = 'Guarderia Sala Soles');
