export interface CategoryRow {
  id: string; // uuid
  name: string; // citext
  slug: string; // citext
  description: string | null;
  image_url: string | null;
  image_url_dark: string | null;
  icon_url: string | null;
  og_image_url: string | null;
  sort_order: number;
  is_active: boolean;
  featured: boolean;
  search_keywords: string[];
  meta_title: string | null;
  meta_description: string | null;
  content: string | null;
  canonical_url: string | null;
  robots: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface SubcategoryRow {
  id: string; // uuid
  category_id: string; // uuid
  name: string; // citext
  slug: string; // citext
  description: string | null;
  image_url: string | null;
  image_url_dark: string | null;
  icon_url: string | null;
  og_image_url: string | null;
  sort_order: number;
  is_active: boolean;
  search_keywords: string[];
  meta_title: string | null;
  meta_description: string | null;
  content: string | null;
  canonical_url: string | null;
  robots: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ProductRow {
  id: string; // uuid
  subcategory_id: string; // uuid
  name: string; // citext
  slug: string; // citext
  brand: string | null; // citext
  description: string | null;
  image_url: string | null;
  image_url_dark: string | null;
  og_image_url: string | null;
  status: 'draft' | 'active' | 'archived';
  sort_order: number;
  search_keywords: string[];
  meta_title: string | null;
  meta_description: string | null;
  content: string | null;
  canonical_url: string | null;
  robots: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  product_code: string | null;
  packaging?: string | null;
  packaging_unit?: string | null;
  est_weight_grams?: number | null;
}

export interface VariantSpecification {
  product_specification: string;
  count: number;
  in_stock: boolean;
  note?: string;
  description?: string;
  price_adjustment?: number;
  tag?: string;
  is_default?: boolean;
  isDefault?: boolean;
}

export interface ProductVariantRow {
  id: string; // uuid
  product_id: string; // uuid
  sku: string; // citext
  name: string; // citext
  sku_unit_id: string | null; // uuid
  unit_quantity: number | string | null;
  price: number | string;
  compare_at_price: number | string | null;
  cost_price: number | string | null;
  stock_quantity: number;
  is_active: boolean;
  is_default: boolean;
  sort_order: number;
  image_url: string | null;
  barcode: string | null;
  weight_grams?: number | null;
  est_weight_grams?: number | null;
  packaging?: string | null;
  packaging_unit?: string | null;
  approx_count?: number | string | null;
  specifications?: VariantSpecification[] | string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface SkuUnitRow {
  id: string; // uuid
  name: string;
  abbreviation: string;
  created_at?: string;
  updated_at?: string;
}

export interface HeroBannerRow {
  id: string; // uuid
  title: string;
  alt_text: string;
  image_url: string;
  image_url_dark?: string | null;
  link_url: string;
  link_label?: string | null;
  target_section?: string | null;
  badge_text?: string | null;
  sort_order: number;
  is_active: boolean;
  start_at?: string | null;
  end_at?: string | null;
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface LiveFeedThreadRow {
  id: string; // uuid
  thread_type: string; // 'dispatch' | 'farm_update' | 'harvest_notice' | 'order_cutoff' | 'promo'
  prefix_text?: string | null;
  highlight_text: string;
  suffix_text?: string | null;
  image_url: string;
  action_type: string;
  link_url?: string | null;
  sort_order: number;
  is_active: boolean;
  is_live_pulse: boolean;
  start_at?: string | null;
  end_at?: string | null;
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface ArcanaInitiativeRow {
  id: string; // uuid
  initiative_type: 'traceability' | 'farmers' | 'green';
  green_type?: 'Logistics' | 'Operations' | 'Environment' | null;
  product: string;
  sourcing_region: string;
  areas_in_region?: string | null;
  predominant_crops?: string | null;
  farmer_count?: string | null;
  farm_code?: string | null;
  land_id?: string | null;
  batch_number: string;
  parity_rate?: string | null;
  metric_highlight?: string | null;
  last_event_date?: string | null;
  image_url?: string | null;
  detail?: string | null;
  certifications?: string[] | null;
  attributes?: string[] | null;
  offtaking_data?: Array<{ crop: string; percent: number; fulfilled: number; target: number }> | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface DeliveryZoneRow {
  id: string; // uuid
  name: string; // text e.g. 'Kilimani / Kileleshwa'
  zone_code?: string | null;
  delivery_fee?: number | null;
  free_threshold?: number | null;
  estimated_mins?: number | null;
  sort_order?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface UiUserOptionItem {
  order: number;
  value: string | number;
  ui_text: string;
}

export interface UiUserOptionRow {
  id: number;
  name: string;
  description?: string | null;
  options: UiUserOptionItem[] | any;
  created_at?: string;
  updated_at?: string;
}

export interface CountyRow {
  id: string | number;
  name: string;
  code?: string | null;
  sort_order?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface PartnerSocialProofRow {
  id: string;
  name: string;
  logo_url: string;
  alt_text: string;
  link_url?: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  created_by?: string | null;
  updated_by?: string | null;
}

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: CategoryRow;
        Insert: Partial<CategoryRow> & Pick<CategoryRow, 'name' | 'slug'>;
        Update: Partial<CategoryRow>;
      };
      subcategories: {
        Row: SubcategoryRow;
        Insert: Partial<SubcategoryRow> & Pick<SubcategoryRow, 'category_id' | 'name' | 'slug'>;
        Update: Partial<SubcategoryRow>;
      };
      products: {
        Row: ProductRow;
        Insert: Partial<ProductRow> & Pick<ProductRow, 'subcategory_id' | 'name' | 'slug'>;
        Update: Partial<ProductRow>;
      };
      product_variants: {
        Row: ProductVariantRow;
        Insert: Partial<ProductVariantRow> & Pick<ProductVariantRow, 'product_id' | 'sku' | 'name' | 'price'>;
        Update: Partial<ProductVariantRow>;
      };
      sku_units: {
        Row: SkuUnitRow;
        Insert: Partial<SkuUnitRow> & Pick<SkuUnitRow, 'name' | 'abbreviation'>;
        Update: Partial<SkuUnitRow>;
      };
      hero_banners: {
        Row: HeroBannerRow;
        Insert: Partial<HeroBannerRow> & Pick<HeroBannerRow, 'title' | 'alt_text' | 'image_url'>;
        Update: Partial<HeroBannerRow>;
      };
      live_feed_threads: {
        Row: LiveFeedThreadRow;
        Insert: Partial<LiveFeedThreadRow> & Pick<LiveFeedThreadRow, 'highlight_text' | 'image_url'>;
        Update: Partial<LiveFeedThreadRow>;
      };
      arcana_initiatives: {
        Row: ArcanaInitiativeRow;
        Insert: Partial<ArcanaInitiativeRow> & Pick<ArcanaInitiativeRow, 'initiative_type' | 'product' | 'sourcing_region' | 'batch_number'>;
        Update: Partial<ArcanaInitiativeRow>;
      };
      delivery_zones: {
        Row: DeliveryZoneRow;
        Insert: Partial<DeliveryZoneRow> & Pick<DeliveryZoneRow, 'name'>;
        Update: Partial<DeliveryZoneRow>;
      };
      counties: {
        Row: CountyRow;
        Insert: Partial<CountyRow> & Pick<CountyRow, 'name'>;
        Update: Partial<CountyRow>;
      };
      partners_social_proof: {
        Row: PartnerSocialProofRow;
        Insert: Partial<PartnerSocialProofRow> & Pick<PartnerSocialProofRow, 'name' | 'logo_url' | 'alt_text'>;
        Update: Partial<PartnerSocialProofRow>;
      };
      ui_user_options: {
        Row: UiUserOptionRow;
        Insert: Partial<UiUserOptionRow> & Pick<UiUserOptionRow, 'name' | 'options'>;
        Update: Partial<UiUserOptionRow>;
      };
    };
  };
}

export interface ArcanaIntakePayload {
  role_type: 'consumer' | 'farmer' | 'partner';
  full_name: string;
  phone_email: string;
  first_name?: string | null;
  second_name?: string | null;
  email?: string | null;
  phone_number?: string | null;
  neighborhood?: string | null;
  neighbourhood_other?: string | null;
  family_size?: string | null;
  family_size_other?: string | null;
  optional_opinions?: string[];
  optional_opinions_other?: string[];
  farm_location?: string | null;
  farm_acreage?: number | null;
  farming_practice?: string | null;
  farming_practice_other?: string | null;
  primary_crop?: { value: string; ui_text?: string } | null;
  primary_crop_other?: string | null;
  biggest_challenge?: string | null;
  organisation_name?: string | null;
  partnership_area?: string | null;
  partnership_detail?: string | null;
  terms_consent_given_at?: string | null;
  updates_consent_given_at?: string | null;
  updates_consent_withdrawn_at?: string | null;
  status?: 'pending' | 'invited' | 'converted' | 'rejected';
  source?: string | null;
  notes?: string | null;
  form_input?: Record<string, any>;
}

export interface ArcanaIntakeRecord extends ArcanaIntakePayload {
  id: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
  updated_by?: string;
}

