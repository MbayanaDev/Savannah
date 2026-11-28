-- ============================================================================
-- SUPABASE TABLE DEFINITION: Counties (public.counties)
-- Kenyan sourcing counties for smallholder farmer onboarding & logistics
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.counties (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name              TEXT NOT NULL,                      -- e.g. 'Kiambu', 'Nyandarua', 'Nakuru'
    code              TEXT,
    sort_order        INTEGER NOT NULL DEFAULT 0,
    is_active         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at        TIMESTAMPTZ,

    CONSTRAINT counties_name_not_blank CHECK (length(trim(name)) > 0)
);

-- Index for sorting and active queries
CREATE INDEX IF NOT EXISTS idx_counties_sort_active
  ON public.counties (sort_order ASC, name ASC)
  WHERE deleted_at IS NULL AND is_active = true;

-- Enable Row Level Security (RLS)
ALTER TABLE public.counties ENABLE ROW LEVEL SECURITY;

-- Allow public read access to active counties
DROP POLICY IF EXISTS "Allow public read access to active counties" ON public.counties;
CREATE POLICY "Allow public read access to active counties"
  ON public.counties
  FOR SELECT
  TO public
  USING (
    deleted_at IS NULL
    AND is_active = true
  );

-- RPC function to fetch counties reliably even under strict RLS
CREATE OR REPLACE FUNCTION public.fn_get_counties()
RETURNS TABLE (
    id UUID,
    name TEXT,
    code TEXT,
    sort_order INTEGER
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
    SELECT
        c.id,
        c.name,
        c.code,
        c.sort_order
    FROM public.counties c
    WHERE c.deleted_at IS NULL
      AND c.is_active = true
    ORDER BY c.sort_order ASC, c.name ASC;
$$;

-- Seed default Kenyan counties
INSERT INTO public.counties (name, code, sort_order)
VALUES
  ('Kiambu', '022', 1),
  ('Nyandarua', '018', 2),
  ('Nakuru', '032', 3),
  ('Murang''a', '021', 4),
  ('Nyeri', '019', 5),
  ('Meru', '012', 6),
  ('Machakos', '016', 7),
  ('Kirinyaga', '020', 8),
  ('Embu', '014', 9),
  ('Laikipia', '031', 10),
  ('Kajiado', '034', 11),
  ('Nairobi', '047', 12)
ON CONFLICT DO NOTHING;
