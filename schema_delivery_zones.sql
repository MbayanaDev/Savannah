-- ============================================================================
-- SUPABASE TABLE DEFINITION: Delivery Zones (public.delivery_zones)
-- Delivery neighborhoods and fulfillment clusters across Nairobi
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.delivery_zones (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name              TEXT NOT NULL,                      -- e.g. 'Kilimani / Kileleshwa', 'Westlands / Spring Valley'
    zone_code         TEXT,                               -- e.g. 'central', 'west', 'north'
    delivery_fee      NUMERIC(10, 2) DEFAULT 150.00,
    free_threshold    NUMERIC(10, 2) DEFAULT 3500.00,
    estimated_mins    INTEGER DEFAULT 45,
    sort_order        INTEGER NOT NULL DEFAULT 0,
    is_active         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at        TIMESTAMPTZ,

    CONSTRAINT delivery_zones_name_not_blank CHECK (length(trim(name)) > 0)
);

-- Index for sorting and active queries
CREATE INDEX IF NOT EXISTS idx_delivery_zones_sort_active 
  ON public.delivery_zones (sort_order ASC, name ASC) 
  WHERE deleted_at IS NULL AND is_active = true;

-- Enable Row Level Security (RLS)
ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;

-- Allow public read access to active delivery zones
DROP POLICY IF EXISTS "Allow public read access to active delivery zones" ON public.delivery_zones;
CREATE POLICY "Allow public read access to active delivery zones"
  ON public.delivery_zones
  FOR SELECT
  TO public
  USING (
    deleted_at IS NULL 
    AND is_active = true
  );

-- RPC function to fetch delivery zones reliably even under strict RLS
CREATE OR REPLACE FUNCTION public.fn_get_delivery_zones()
RETURNS TABLE (
    id UUID,
    name TEXT,
    zone_code TEXT,
    delivery_fee NUMERIC,
    free_threshold NUMERIC,
    estimated_mins INTEGER,
    sort_order INTEGER
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
    SELECT 
        dz.id,
        dz.name,
        dz.zone_code,
        dz.delivery_fee,
        dz.free_threshold,
        dz.estimated_mins,
        dz.sort_order
    FROM public.delivery_zones dz
    WHERE dz.deleted_at IS NULL
      AND dz.is_active = true
    ORDER BY dz.sort_order ASC, dz.name ASC;
$$;

-- Seed default Nairobi delivery zones
INSERT INTO public.delivery_zones (name, zone_code, delivery_fee, free_threshold, estimated_mins, sort_order)
VALUES
  ('Kilimani / Kileleshwa', 'central', 150.00, 3500.00, 45, 1),
  ('Westlands / Spring Valley', 'west', 150.00, 3500.00, 40, 2),
  ('Karen / Langata', 'suburbs', 300.00, 4500.00, 60, 3),
  ('Lavington / Riverside', 'west', 180.00, 3500.00, 50, 4),
  ('Runda / Gigiri / Whispers', 'north', 280.00, 4500.00, 60, 5),
  ('Parklands / Highridge', 'north', 150.00, 3500.00, 40, 6),
  ('South B / South C', 'south', 250.00, 4000.00, 60, 7),
  ('Ngong Road / Riara', 'west', 200.00, 3500.00, 50, 8),
  ('Upper Hill / CBD Fringe', 'central', 180.00, 3500.00, 45, 9),
  ('Kitisuru / Nyari', 'north', 240.00, 4000.00, 50, 10),
  ('Muthaiga / Old Muthaiga', 'north', 220.00, 4000.00, 50, 11),
  ('Roysambu & Garden City', 'north', 350.00, 5000.00, 75, 12)
ON CONFLICT DO NOTHING;
