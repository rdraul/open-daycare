CREATE TYPE public.child_status AS ENUM (''active'', ''archived'');

-- Create rooms table
CREATE TABLE public.rooms (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    daycare_id uuid NOT NULL REFERENCES public.daycares (id) ON DELETE CASCADE,
    name text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;

-- Insert 3 default rooms, one of which is  alas soles
-- Using a subquery to get the daycare_id by name from the daycares table
INSERT INTO public.rooms (daycare_id, name)
SELECT d.id, r.name
FROM (VALUES (''Soles''), (''Play''), (''Art'')) AS r(name)
CROSS JOIN public.daycares d
WHERE d.name = ''Guarderia Sala Soles'';
