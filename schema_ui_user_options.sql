-- ============================================================================
-- SUPABASE TABLE DEFINITION: UI User Options (public.ui_user_options)
-- Dynamic selection menus and option lists configured for user interfaces
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.ui_user_options (
    id                BIGINT PRIMARY KEY,
    name              TEXT NOT NULL,
    description       TEXT,
    options           JSONB[] NOT NULL DEFAULT '{}',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.ui_user_options ENABLE ROW LEVEL SECURITY;

-- Allow public read access to UI user options
DROP POLICY IF EXISTS "Allow public read access to ui_user_options" ON public.ui_user_options;
CREATE POLICY "Allow public read access to ui_user_options"
  ON public.ui_user_options
  FOR SELECT
  TO public
  USING (true);

-- Seed ID 1: Household size buckets
INSERT INTO public.ui_user_options (id, created_at, description, updated_at, name, options) 
VALUES (
  1, 
  '2026-11-12 07:15:17.710259+00', 
  'Number of people in the household, grouped into buckets.', 
  '2026-11-12 07:15:17.710259+00', 
  'household size', 
  ARRAY[
    '{"order":1,"value":1,"ui_text":"Solo/Couple (1-2 people)"}'::jsonb,
    '{"order":2,"value":2,"ui_text":"Family (3-4 people)"}'::jsonb,
    '{"order":3,"value":3,"ui_text":"Large Household (5+ people)"}'::jsonb,
    '{"order":4,"value":4,"ui_text":"Family Event (10+ people)"}'::jsonb
  ]
)
ON CONFLICT (id) DO UPDATE 
SET 
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  options = EXCLUDED.options,
  updated_at = now();

-- Seed ID 2: Weekly basket preferences
INSERT INTO public.ui_user_options (id, name, description, options)
VALUES (
  2,
  'weekly basket preferences',
  'Produce or features consumers want in their weekly basket (up to 4 selections).',
  ARRAY[
    '{"order":1,"value":1,"ui_text":"Indigenous greens (managu, terere, saget)"}'::jsonb,
    '{"order":2,"value":2,"ui_text":"Crisp salad greens (baby spinach, sweet kale, arugula)"}'::jsonb,
    '{"order":3,"value":3,"ui_text":"High-altitude roots (heirloom carrots, baby beetroot)"}'::jsonb,
    '{"order":4,"value":4,"ui_text":"Ripe Hass avocados & seasonal orchard fruits"}'::jsonb,
    '{"order":5,"value":5,"ui_text":"Fresh organic culinary herbs (coriander, mint, rosemary)"}'::jsonb,
    '{"order":6,"value":6,"ui_text":"Pastured farm-fresh organic eggs"}'::jsonb,
    '{"order":7,"value":7,"ui_text":"Cold-pressed virgin culinary oils & raw honey"}'::jsonb,
    '{"order":8,"value":8,"ui_text":"Solar-chilled dawn-harvest delivery"}'::jsonb,
    '{"order":9,"value":9,"ui_text":"QR code harvest passport on each crate"}'::jsonb
  ]
)
ON CONFLICT (id) DO UPDATE 
SET 
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  options = EXCLUDED.options,
  updated_at = now();

-- Seed ID 3: Current farming practice
INSERT INTO public.ui_user_options (id, name, description, options)
VALUES (
  3,
  'current farming practice',
  'Farmer agricultural practice classification options.',
  ARRAY[
    '{"order":1,"value":1,"ui_text":"Certified Organic / Bio-Inputs"}'::jsonb,
    '{"order":2,"value":2,"ui_text":"Transitioning away from chemical sprays"}'::jsonb,
    '{"order":3,"value":3,"ui_text":"Conventional seeking fair guaranteed payout"}'::jsonb
  ]
)
ON CONFLICT (id) DO UPDATE 
SET 
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  options = EXCLUDED.options,
  updated_at = now();

-- Seed ID 4: Primary crops grown
INSERT INTO public.ui_user_options (id, name, description, options)
VALUES (
  4,
  'primary crops grown',
  'Primary crop categories grown by partner and applicant farmers.',
  ARRAY[
    '{"order":1,"value":1,"ui_text":"Sukuma Wiki, Baby Spinach & Kale"}'::jsonb,
    '{"order":2,"value":2,"ui_text":"Indigenous Greens (Managu, Terere, Saget)"}'::jsonb,
    '{"order":3,"value":3,"ui_text":"Carrots, Beetroot & Highland Roots"}'::jsonb,
    '{"order":4,"value":4,"ui_text":"Tomatoes, Bell Peppers & Onions"}'::jsonb,
    '{"order":5,"value":5,"ui_text":"Culinary Herbs (Coriander, Mint, Rosemary)"}'::jsonb,
    '{"order":6,"value":6,"ui_text":"Hass Avocados, Tree Tomatoes & Orchard Fruits"}'::jsonb,
    '{"order":7,"value":7,"ui_text":"French Beans, Sugar Snaps & Highland Peas"}'::jsonb,
    '{"order":8,"value":8,"ui_text":"Potatoes, Sweet Potatoes & Arrowroots"}'::jsonb,
    '{"order":9,"value":9,"ui_text":"Bananas, Passion Fruits & Mangoes"}'::jsonb
  ]
)
ON CONFLICT (id) DO UPDATE 
SET 
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  options = EXCLUDED.options,
  updated_at = now();

-- Seed ID 5: Partnership collaboration domain
INSERT INTO public.ui_user_options (id, name, description, options)
VALUES (
  5,
  'partnership collaboration domain',
  'Partnership collaboration areas for institutional and technology partners.',
  ARRAY[
    '{"order":1,"value":1,"ui_text":"Cold-Chain Logistics & Solar Storage"}'::jsonb,
    '{"order":2,"value":2,"ui_text":"Electric Delivery Fleet / Swappable EV"}'::jsonb,
    '{"order":3,"value":3,"ui_text":"Organic Bio-Inputs & Microbial Soil Health"}'::jsonb,
    '{"order":4,"value":4,"ui_text":"Lab Chromatography & Food Residue Testing"}'::jsonb,
    '{"order":5,"value":5,"ui_text":"Culinary / Hospitality Commercial Buyer"}'::jsonb,
    '{"order":6,"value":6,"ui_text":"Impact Capital & Carbon Offset Verification"}'::jsonb
  ]
)
ON CONFLICT (id) DO UPDATE 
SET 
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  options = EXCLUDED.options,
  updated_at = now();
