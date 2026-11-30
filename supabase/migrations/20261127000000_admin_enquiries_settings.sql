-- Migration: Add lead source tracking to enquiries and create dynamic site_settings table

-- 1. Ensure enquiries table exists and add source tracking columns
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

ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'Website Form',
  ADD COLUMN IF NOT EXISTS source_page TEXT;

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_source ON public.enquiries (source);

-- 2. Create dynamic site_settings table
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

-- Seed default settings row if not present
INSERT INTO public.site_settings (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;
