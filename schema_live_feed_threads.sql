-- ============================================================================
-- SUPABASE TABLE DEFINITION: Live Feed Thread Ticker (public.live_feed_threads)
-- Real-time scrolling ticker thread above the hero carousel
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.live_feed_threads (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- classification
    thread_type       TEXT NOT NULL DEFAULT 'farm_update', 
                      -- 'dispatch', 'farm_update', 'harvest_notice', 'order_cutoff', 'promo'

    -- content structure (prefix + highlight + suffix allows rich editorial styling)
    prefix_text       TEXT,                               -- e.g. 'Limuru Highland Farm: '
    highlight_text    TEXT NOT NULL,                      -- e.g. 'Morning mist harvest' or '{neighborhood}'
    suffix_text       TEXT,                               -- e.g. ' collards & spinach packed'
    image_url         TEXT NOT NULL,                      -- thumbnail icon e.g. produce photo

    action_type       TEXT NOT NULL DEFAULT 'scroll_to_section',
    link_url          TEXT,

    -- merchandising & priority
    sort_order        INTEGER NOT NULL DEFAULT 0,
    is_active         BOOLEAN NOT NULL DEFAULT TRUE,
    is_live_pulse     BOOLEAN NOT NULL DEFAULT TRUE,      -- green pulsing indicator

    -- scheduling (NULL = always active / no cutoff)
    start_at          TIMESTAMPTZ,
    end_at            TIMESTAMPTZ,

    -- admin metadata
    admin_notes       TEXT,

    -- audit
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at        TIMESTAMPTZ,

    CONSTRAINT live_feed_threads_highlight_not_blank CHECK (length(trim(highlight_text)) > 0),
    CONSTRAINT live_feed_threads_schedule_valid CHECK (
        start_at IS NULL OR end_at IS NULL OR end_at >= start_at
    )
);

-- Index for ordering and filtering
CREATE INDEX IF NOT EXISTS idx_live_feed_threads_sort_active 
  ON public.live_feed_threads (sort_order ASC, created_at DESC) 
  WHERE deleted_at IS NULL AND is_active = true;

-- Enable Row Level Security (RLS)
ALTER TABLE public.live_feed_threads ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access to active, scheduled thread ticker items
DROP POLICY IF EXISTS "Allow public read access to active live feed threads" ON public.live_feed_threads;
CREATE POLICY "Allow public read access to active live feed threads"
  ON public.live_feed_threads
  FOR SELECT
  TO public
  USING (
    deleted_at IS NULL 
    AND is_active = true
    AND (start_at IS NULL OR start_at <= now())
    AND (end_at IS NULL OR end_at >= now())
  );

-- Policy: Allow authenticated users / admins full write access
DROP POLICY IF EXISTS "Allow authenticated management of live feed threads" ON public.live_feed_threads;
CREATE POLICY "Allow authenticated management of live feed threads"
  ON public.live_feed_threads
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RPC function to query active threads with SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.fn_get_live_feed_threads()
RETURNS SETOF public.live_feed_threads
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT *
  FROM public.live_feed_threads
  WHERE deleted_at IS NULL
    AND is_active = true
    AND (start_at IS NULL OR start_at <= now())
    AND (end_at IS NULL OR end_at >= now())
  ORDER BY sort_order ASC, created_at DESC;
$$;

GRANT EXECUTE ON FUNCTION public.fn_get_live_feed_threads() TO anon, authenticated, service_role;

-- Seed Data: Insert baseline ticker rows
INSERT INTO public.live_feed_threads (
  id,
  thread_type,
  prefix_text,
  highlight_text,
  suffix_text,
  image_url,
  action_type,
  link_url,
  sort_order,
  is_active,
  is_live_pulse
) VALUES 
(
  't0000001-0000-0000-0000-000000000001',
  'dispatch',
  'Dispatching now to ',
  '{neighborhood}',
  ' ({eta} mins ETA)',
  '/src/assets/images/hero_fresh_produce_basket_1792228072880.jpg',
  'open_neighborhood_modal',
  '#neighborhood-modal',
  1,
  true,
  true
),
(
  't0000002-0000-0000-0000-000000000002',
  'farm_update',
  'Limuru Highland Farm: ',
  'Morning mist harvest',
  ' collards & spinach packed',
  '/src/assets/images/product_spinach_kale_1792228088029.jpg',
  'scroll_to_section',
  '#produce-catalog',
  2,
  true,
  true
),
(
  't0000003-0000-0000-0000-000000000003',
  'farm_update',
  'Murang''a Organic: ',
  'Grade 1 Hass avocados',
  ' ripe & creamy',
  '/src/assets/images/product_hass_avocado_1792228088344.jpg',
  'scroll_to_section',
  '#produce-catalog',
  3,
  true,
  true
),
(
  't0000004-0000-0000-0000-000000000004',
  'farm_update',
  'Hearth Bakery Tigoni: ',
  'Fresh warm crusty sourdough',
  ' pulled from stone deck',
  '/src/assets/images/product_sourdough_loaf_1792228088760.jpg',
  'scroll_to_section',
  '#produce-catalog',
  4,
  true,
  true
),
(
  't0000005-0000-0000-0000-000000000005',
  'farm_update',
  'Embu Orchards: ',
  'Tree-ripened purple passion fruits',
  ' arrived at refrigerated hub',
  '/src/assets/images/product_passion_fruit_1792228088974.jpg',
  'scroll_to_section',
  '#produce-catalog',
  5,
  true,
  true
),
(
  't0000006-0000-0000-0000-000000000006',
  'order_cutoff',
  'Order before ',
  '11:00 AM',
  ' for afternoon arrival · Lipa na M-Pesa native',
  '/src/assets/images/hero_fresh_produce_basket_1792228072880.jpg',
  'scroll_to_section',
  '#produce-catalog',
  6,
  true,
  true
)
ON CONFLICT (id) DO UPDATE SET
  thread_type = EXCLUDED.thread_type,
  prefix_text = EXCLUDED.prefix_text,
  highlight_text = EXCLUDED.highlight_text,
  suffix_text = EXCLUDED.suffix_text,
  image_url = EXCLUDED.image_url,
  action_type = EXCLUDED.action_type,
  link_url = EXCLUDED.link_url,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active,
  is_live_pulse = EXCLUDED.is_live_pulse,
  updated_at = now();
