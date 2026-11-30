-- ============================================================================
-- MithiTax Complete Database Setup (Supabase / PostgreSQL)
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
--
-- Note: For @zwantum/blog tables (blog_authors, blog_posts, blog_media, etc.),
-- also run ZwantumBlog's master migration:
-- https://github.com/zwantum/ZwantumBlog/blob/main/database/migrations/apply_all.sql
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Enquiries (Contact Page, Service Page, Home Consultation forms)
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  company_name TEXT,
  service_category TEXT,
  requirement_details TEXT,
  source TEXT DEFAULT 'Website Form',
  source_page TEXT,
  status TEXT DEFAULT 'new',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure columns exist if enquiries table was created from an earlier migration
ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'Website Form',
  ADD COLUMN IF NOT EXISTS source_page TEXT;

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_source ON public.enquiries (source);

-- 2. Dynamic Site Settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  name TEXT NOT NULL DEFAULT 'Mithi Tax',
  tagline TEXT NOT NULL DEFAULT 'Financial Services, Tax & Legal',
  phone TEXT NOT NULL DEFAULT '+91 93343 59514',
  whatsapp_number TEXT NOT NULL DEFAULT '+91 93343 59514',
  email TEXT NOT NULL DEFAULT 'mithitax.in@gmail.com',
  address TEXT NOT NULL DEFAULT 'Bishoul, Tatuar, Manigachhi, Darbhanga, Bihar – 847422, India',
  working_hours TEXT NOT NULL DEFAULT 'Mon – Sat, 10:00 AM – 7:00 PM IST',
  response_sla TEXT NOT NULL DEFAULT 'Within 1 business day',
  url TEXT NOT NULL DEFAULT 'https://mithitax.com',
  default_meta_description TEXT NOT NULL DEFAULT 'Your trusted online partner for business registration, accounting, income tax, GST compliance, and legal documentation across India.',
  enable_form_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  notification_email TEXT NOT NULL DEFAULT 'mithitax.in@gmail.com',
  social_links JSONB NOT NULL DEFAULT '{"linkedin": "", "twitter": "", "facebook": ""}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.site_settings (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;

-- 3. Service Categories & Services
CREATE TABLE IF NOT EXISTS public.service_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  description TEXT,
  deliverables JSONB DEFAULT '[]'::jsonb,
  faqs JSONB DEFAULT '[]'::jsonb,
  price_inr NUMERIC,
  order_index INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. FAQs & Clients
CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  tagline TEXT,
  logo_url TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Supabase Storage Bucket ('media') for Blog & Website Images
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read access for media bucket" ON storage.objects;
CREATE POLICY "Public read access for media bucket"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

DROP POLICY IF EXISTS "Allow uploads to media bucket" ON storage.objects;
CREATE POLICY "Allow uploads to media bucket"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media');

DROP POLICY IF EXISTS "Allow updates to media bucket" ON storage.objects;
CREATE POLICY "Allow updates to media bucket"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'media');

DROP POLICY IF EXISTS "Allow deletes from media bucket" ON storage.objects;
CREATE POLICY "Allow deletes from media bucket"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'media');

-- 6. Grant table permissions to Supabase API roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.blog_authors,
  public.blog_media,
  public.blog_categories,
  public.blog_tags,
  public.blog_posts,
  public.blog_post_categories,
  public.blog_post_tags,
  public.blog_post_revisions,
  public.blog_post_seo,
  public.blog_redirects,
  public.blog_comments,
  public.blog_settings,
  public.blog_backups
TO anon, authenticated;
