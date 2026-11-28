-- ============================================================================
-- SUPABASE TABLE DEFINITION: Hero Banners (public.hero_banners)
-- Dynamic storefront hero banner carousel containers
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.hero_banners (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- content
    title             TEXT NOT NULL,
    alt_text          TEXT NOT NULL,
    image_url         TEXT NOT NULL,
    image_url_dark    TEXT,

    -- call to action
    link_url          TEXT NOT NULL DEFAULT '#produce-catalog',
    link_label        TEXT DEFAULT 'Shop Now',
    target_section    TEXT DEFAULT 'produce-catalog',
    badge_text        TEXT,

    -- merchandising
    sort_order        INTEGER NOT NULL DEFAULT 0,
    is_active         BOOLEAN NOT NULL DEFAULT TRUE,

    -- scheduling (NULL = always / no limit)
    start_at          TIMESTAMPTZ,
    end_at            TIMESTAMPTZ,

    -- admin metadata
    admin_notes       TEXT,

    -- audit
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at        TIMESTAMPTZ,

    CONSTRAINT hero_banners_title_not_blank CHECK (length(trim(title)) > 0),
    CONSTRAINT hero_banners_alt_text_not_blank CHECK (length(trim(alt_text)) > 0),
    CONSTRAINT hero_banners_schedule_valid CHECK (
        start_at IS NULL OR end_at IS NULL OR end_at >= start_at
    )
);

-- Index for ordering and filtering
CREATE INDEX IF NOT EXISTS idx_hero_banners_sort_active 
  ON public.hero_banners (sort_order ASC, created_at DESC) 
  WHERE deleted_at IS NULL AND is_active = true;

-- Enable Row Level Security (RLS)
ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to active, scheduled banners
DROP POLICY IF EXISTS "Allow public read access to active hero banners" ON public.hero_banners;
CREATE POLICY "Allow public read access to active hero banners"
  ON public.hero_banners
  FOR SELECT
  TO public
  USING (
    deleted_at IS NULL 
    AND is_active = true
    AND (start_at IS NULL OR start_at <= now())
    AND (end_at IS NULL OR end_at >= now())
  );

-- Policy: Allow authenticated users / admins full write access
DROP POLICY IF EXISTS "Allow authenticated management of hero banners" ON public.hero_banners;
CREATE POLICY "Allow authenticated management of hero banners"
  ON public.hero_banners
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RPC function to bypass RLS restrictions safely when needed
CREATE OR REPLACE FUNCTION public.fn_get_hero_banners()
RETURNS SETOF public.hero_banners
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT *
  FROM public.hero_banners
  WHERE deleted_at IS NULL
    AND is_active = true
    AND (start_at IS NULL OR start_at <= now())
    AND (end_at IS NULL OR end_at >= now())
  ORDER BY sort_order ASC, created_at DESC;
$$;

GRANT EXECUTE ON FUNCTION public.fn_get_hero_banners() TO anon, authenticated, service_role;

-- Seed Data: Insert baseline rows into public.hero_banners
INSERT INTO public.hero_banners (
  id,
  title,
  alt_text,
  image_url,
  link_url,
  link_label,
  target_section,
  badge_text,
  sort_order,
  is_active
) VALUES 
(
  'b0000001-0000-0000-0000-000000000001',
  'Highland Produce Basket',
  'Highland organic fresh produce basket with greens, avocados and sourdough',
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80',
  '#produce-catalog',
  'Shop Harvest',
  'produce-catalog',
  'Farm Fresh',
  1,
  true
),
(
  'b0000002-0000-0000-0000-000000000002',
  'Tree-Ripened Hass Avocados',
  'Tree-ripened Murang''a creamy Hass avocados',
  'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=1000&q=80',
  '#produce-catalog',
  'Explore Fruits',
  'fruits',
  'Murang''a Organic',
  2,
  true
),
(
  'b0000003-0000-0000-0000-000000000003',
  'Misty Highland Organic Greens',
  'Misty highland fresh organic spinach and crisp curly sukuma kale',
  'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=1000&q=80',
  '#produce-catalog',
  'Fresh Greens',
  'veg',
  'Limuru Mist',
  3,
  true
),
(
  'b0000004-0000-0000-0000-000000000004',
  'Sweet Golden Passion Fruit',
  'Sweet golden Kenyan passion fruits from Embu Orchards',
  'https://images.unsplash.com/photo-1589533610925-1cffc309ebaa?auto=format&fit=crop&w=1000&q=80',
  '#produce-catalog',
  'Order Now',
  'fruits',
  'Embu Orchards',
  4,
  true
),
(
  'b0000005-0000-0000-0000-000000000005',
  'Highland Fresh Aromatics & Herbs',
  'Vibrant highland dhania coriander, garlic, ginger and chilies',
  'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
  '#produce-catalog',
  'Spice & Herb',
  'aromatics',
  'Daily Cut',
  5,
  true
),
(
  'b0000006-0000-0000-0000-000000000006',
  'Stone-Ground Artisan Sourdough',
  'Crispy stone-ground artisan sourdough loaf from Hearth Bakery Tigoni',
  'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
  '#produce-catalog',
  'Fresh Bake',
  'produce-catalog',
  'Tigoni Hearth',
  6,
  true
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  alt_text = EXCLUDED.alt_text,
  image_url = EXCLUDED.image_url,
  link_url = EXCLUDED.link_url,
  link_label = EXCLUDED.link_label,
  target_section = EXCLUDED.target_section,
  badge_text = EXCLUDED.badge_text,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active,
  updated_at = now();
