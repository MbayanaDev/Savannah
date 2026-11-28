-- ============================================================================
-- SUPABASE TABLE DEFINITION: Savannah Arcana Initiatives Feed
-- Table: public.arcana_initiatives
-- Powers the interactive Traceability, Farmer Welfare, and Green Logistics feed
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.arcana_initiatives (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- classification
    initiative_type   TEXT NOT NULL, 
                      -- 'traceability', 'farmers', 'green'
    green_type        TEXT, 
                      -- 'Logistics', 'Operations', 'Environment' (optional, used when initiative_type = 'green')

    -- identity & origin
    product           TEXT NOT NULL,                      -- e.g. 'Subukia Cluster Tomatoes' or 'Kiambu Smallholders Group'
    sourcing_region   TEXT NOT NULL,                      -- e.g. 'Subukia Escarpment', 'Kiambu County'
    areas_in_region   TEXT,                               -- e.g. 'Limuru, Githunguri, Lari & Tigoni'
    predominant_crops TEXT,                               -- e.g. 'Sukuma Wiki, Baby Spinach & Sweet Leeks'
    farmer_count      TEXT,                               -- e.g. '420 Farmers'
    farm_code         TEXT,                               -- e.g. 'ARC-SB503E/0514'
    land_id           TEXT,                               -- e.g. 'SB503E'
    batch_number      TEXT NOT NULL,                      -- e.g. 'ARC-20261023-SB503E'

    -- metrics & performance
    parity_rate       TEXT,                               -- e.g. '78.9%' or '83.1%'
    metric_highlight  TEXT,                               -- e.g. '100% Zero-Emission Fleet' or '120 kWp Solar'
    last_event_date   TEXT,                               -- e.g. 'Oct 26, 2026'

    -- media & editorial
    image_url         TEXT,                               -- photo of farm, harvest, or fleet
    detail            TEXT,                               -- editorial description of the intervention

    -- arrays & structured json
    certifications    TEXT[] DEFAULT '{}',                -- e.g. ARRAY['Solar Hydro-Cooled', 'Push-Pull Bio-Shield', 'GAP Certified']
    attributes        TEXT[] DEFAULT '{}',                -- e.g. ARRAY['Zero Synthetic Nitrogen', 'Bio-Char Enriched']
    offtaking_data    JSONB DEFAULT '[]'::jsonb,          -- e.g. '[{"crop": "Cluster Tomatoes", "percent": 90, "fulfilled": 1350, "target": 1500}]'

    -- merchandising & priority
    sort_order        INTEGER NOT NULL DEFAULT 0,
    is_active         BOOLEAN NOT NULL DEFAULT TRUE,

    -- audit
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at        TIMESTAMPTZ,

    CONSTRAINT arcana_initiatives_type_check CHECK (
        initiative_type IN ('traceability', 'farmers', 'green')
    ),
    CONSTRAINT arcana_initiatives_batch_not_blank CHECK (length(trim(batch_number)) > 0),
    CONSTRAINT arcana_initiatives_product_not_blank CHECK (length(trim(product)) > 0)
);

-- Composite Index for fast active filtered & sorted reads
CREATE INDEX IF NOT EXISTS idx_arcana_initiatives_type_sort 
  ON public.arcana_initiatives (initiative_type, sort_order ASC, created_at DESC) 
  WHERE deleted_at IS NULL AND is_active = true;

-- Enable Row Level Security (RLS)
ALTER TABLE public.arcana_initiatives ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to active records
DROP POLICY IF EXISTS "Allow public read access to active arcana initiatives" ON public.arcana_initiatives;
CREATE POLICY "Allow public read access to active arcana initiatives"
  ON public.arcana_initiatives
  FOR SELECT
  TO public
  USING (
    deleted_at IS NULL 
    AND is_active = true
  );

-- Policy: Allow authenticated users / admins full write access
DROP POLICY IF EXISTS "Allow authenticated management of arcana initiatives" ON public.arcana_initiatives;
CREATE POLICY "Allow authenticated management of arcana initiatives"
  ON public.arcana_initiatives
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RPC function to query active initiatives by type with SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.fn_get_arcana_initiatives(p_type TEXT DEFAULT NULL)
RETURNS SETOF public.arcana_initiatives
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT *
  FROM public.arcana_initiatives
  WHERE deleted_at IS NULL
    AND is_active = true
    AND (p_type IS NULL OR initiative_type = p_type)
  ORDER BY sort_order ASC, created_at DESC;
$$;

GRANT EXECUTE ON FUNCTION public.fn_get_arcana_initiatives(TEXT) TO anon, authenticated, service_role;

-- ============================================================================
-- SEED DATA: Insert baseline records
-- ============================================================================

INSERT INTO public.arcana_initiatives (
  id,
  initiative_type,
  green_type,
  product,
  sourcing_region,
  areas_in_region,
  predominant_crops,
  farmer_count,
  farm_code,
  land_id,
  batch_number,
  parity_rate,
  metric_highlight,
  last_event_date,
  image_url,
  detail,
  certifications,
  attributes,
  offtaking_data,
  sort_order,
  is_active
) VALUES 
-- 1. Traceability: Kinangop Plateau Carrots
(
  'b0000001-0000-0000-0000-000000000001',
  'traceability',
  NULL,
  'Nantes Carrots & Baby Beetroots',
  'Kinangop Plateau',
  'Engineer, North Kinangop & Magumu',
  'Nantes Carrots, Baby Beetroots',
  NULL,
  'ARC-KG912B/0411',
  'KG912B',
  'ARC-20261023-KG912B',
  '81.4%',
  NULL,
  'Oct 23, 2026',
  'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=300&q=80',
  'Grown exclusively in fermented bokashi compost & vermiculture worm tea. Fosters deep microbial root symbiosis without chemical fertilizers.',
  ARRAY['Living Soil Certified', 'Zero Nitrogen Leaching', 'Rain-Fed Highland'],
  ARRAY['Zero Synthetic Nitrogen', 'Bio-Char Enriched'],
  '[{"crop": "Nantes Carrots", "percent": 88, "fulfilled": 880, "target": 1000}, {"crop": "Baby Beetroots", "percent": 95, "fulfilled": 380, "target": 400}]'::jsonb,
  1,
  true
),
-- 2. Traceability: Naivasha Herbs
(
  'b0000002-0000-0000-0000-000000000002',
  'traceability',
  NULL,
  'Heirloom Sweet Mint & Culinary Herbs',
  'Naivasha Spring Basin',
  'South Lake, Moi Ndabi & Mai Mahiu',
  'Sweet Mint, Fresh Coriander',
  NULL,
  'ARC-NV302C/0105',
  'NV302C',
  'ARC-20261023-NV302C',
  '80.0%',
  NULL,
  'Oct 23, 2026',
  'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&w=300&q=80',
  'Irrigated solely by gravity-fed volcanic mountain springs. Regularly tested and certified zero industrial runoff, coliforms, or heavy metals.',
  ARRAY['Volcanic Spring Tested', 'Heavy-Metal Free', 'HCD Approved'],
  ARRAY['Spring Drip Fed', 'Banana-Fiber Packed'],
  '[{"crop": "Sweet Mint & Herbs", "percent": 94, "fulfilled": 470, "target": 500}, {"crop": "Crisp Coriander", "percent": 89, "fulfilled": 356, "target": 400}]'::jsonb,
  2,
  true
),
-- 3. Traceability: Murang'a Hass Avocados
(
  'b0000003-0000-0000-0000-000000000003',
  'traceability',
  NULL,
  'Export-Grade Hass Avocados',
  'Murang''a Slopes',
  'Kangema, Mathioya & Kigumo',
  'Export Hass Avocados',
  NULL,
  'ARC-MR708D/0722',
  'MR708D',
  'ARC-20261022-MR708D',
  '82.5%',
  NULL,
  'Oct 22, 2026',
  'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=300&q=80',
  'Orchards bordered by 300+ native stingless bee colonies. Strictly zero neonicotinoid or flowering sprays, restoring wild pollination biodiversity.',
  ARRAY['Native Bee Sanctuary', 'GlobalG.A.P.', 'Zero Neonicotinoids'],
  ARRAY['Bee Sanctuary Restored', '0.00 ppm Residue'],
  '[{"crop": "Hass Avocados", "percent": 96, "fulfilled": 1920, "target": 2000}]'::jsonb,
  3,
  true
),
-- 4. Traceability: Subukia Cluster Tomatoes
(
  'b0000004-0000-0000-0000-000000000004',
  'traceability',
  NULL,
  'Subukia Cluster Tomatoes',
  'Subukia Escarpment',
  'Subukia Valley, Kabazi & Bahati',
  'Cluster Tomatoes',
  NULL,
  'ARC-SB503E/0514',
  'SB503E',
  'ARC-20261023-SB503E',
  '78.9%',
  NULL,
  'Oct 23, 2026',
  'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=300&q=80',
  'Solar hydro-cooled to 4°C within 35 minutes of dawn harvest. Sealed in returnable crates with zero chemical fumigation.',
  ARRAY['Solar Hydro-Cooled', 'Push-Pull Bio-Shield', 'GAP Certified'],
  ARRAY['Solar Hydro-Cooled', 'Push-Pull Bio-Shield'],
  '[{"crop": "Cluster Tomatoes", "percent": 90, "fulfilled": 1350, "target": 1500}]'::jsonb,
  4,
  true
),
-- 5. Farmer Welfare: Kiambu Smallholders Group
(
  'b0000005-0000-0000-0000-000000000005',
  'farmers',
  NULL,
  'Kiambu Smallholders Group',
  'Kiambu County',
  'Limuru, Githunguri, Lari & Tigoni',
  'Sukuma Wiki, Baby Spinach & Sweet Leeks',
  '420 Farmers',
  'FRM-2026-LM482A',
  'LM482A',
  'FRM-2026-LM482A',
  '79.2%',
  NULL,
  'Oct 26, 2026',
  NULL,
  'Lead Smallholder & Women Coop Founder · Direct scale-to-mobile settlement with zero broker deductions.',
  ARRAY['24-Hr M-Pesa Settlement', 'Bio-Input Capacity', 'GAP Certified'],
  ARRAY['24-Hr M-Pesa Settlement', 'Bio-Input Capacity', 'GAP Certified'],
  '[]'::jsonb,
  5,
  true
),
-- 6. Green Logistics: Last Mile Green Deliveries
(
  'b0000006-0000-0000-0000-000000000006',
  'green',
  'Logistics',
  'Last Mile Green Deliveries',
  'Nairobi Metropolitan & Residential Corridors',
  NULL,
  NULL,
  NULL,
  NULL,
  'INIT-GRN-01',
  'INIT-GRN-01',
  '100%',
  '100% Zero-Emission Fleet',
  NULL,
  'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=400&q=80',
  'Operating dedicated 100% electric cargo vans and e-bikes for whisper-quiet, zero-emission last mile deliveries across urban residential routes.',
  ARRAY['Electric Cargo Vans', 'Solar Swappable Batteries', 'Zero Tailpipe CO₂'],
  ARRAY['Electric Cargo Vans', 'Solar Swappable Batteries', 'Zero Tailpipe CO₂'],
  '[]'::jsonb,
  6,
  true
)
ON CONFLICT (id) DO UPDATE SET
  initiative_type = EXCLUDED.initiative_type,
  green_type = EXCLUDED.green_type,
  product = EXCLUDED.product,
  sourcing_region = EXCLUDED.sourcing_region,
  areas_in_region = EXCLUDED.areas_in_region,
  predominant_crops = EXCLUDED.predominant_crops,
  farmer_count = EXCLUDED.farmer_count,
  farm_code = EXCLUDED.farm_code,
  land_id = EXCLUDED.land_id,
  batch_number = EXCLUDED.batch_number,
  parity_rate = EXCLUDED.parity_rate,
  metric_highlight = EXCLUDED.metric_highlight,
  last_event_date = EXCLUDED.last_event_date,
  image_url = EXCLUDED.image_url,
  detail = EXCLUDED.detail,
  certifications = EXCLUDED.certifications,
  attributes = EXCLUDED.attributes,
  offtaking_data = EXCLUDED.offtaking_data,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active,
  updated_at = now();
