-- Phase 1: Security hardening, site_settings sync, and guest complaints with tracking code

-- 1. Sync missing personnel_image_shape column in site_settings
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS personnel_image_shape TEXT NOT NULL DEFAULT 'circle';

-- 2. Add missing RLS policies on public.ita_indicators
DROP POLICY IF EXISTS "ITA indicators public read" ON public.ita_indicators;
CREATE POLICY "ITA indicators public read"
ON public.ita_indicators
FOR SELECT
TO anon, authenticated
USING (is_published = true OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role));

DROP POLICY IF EXISTS "ITA indicators admin write" ON public.ita_indicators;
CREATE POLICY "ITA indicators admin write"
ON public.ita_indicators
FOR ALL
TO authenticated
USING (public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'::public.app_role));

-- 3. Restrict trigger function handle_new_user() from direct API invocation
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 4. Enable guest complaints + tracking_code + safe status lookup RPC
ALTER TABLE public.complaints
ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE public.complaints
ADD COLUMN IF NOT EXISTS tracking_code TEXT;

UPDATE public.complaints
SET tracking_code = 'MU2-' || (EXTRACT(YEAR FROM created_at)::int + 543)::text || '-' || UPPER(SUBSTRING(REPLACE(id::text, '-', ''), 1, 6))
WHERE tracking_code IS NULL OR trim(tracking_code) = '';

ALTER TABLE public.complaints
ALTER COLUMN tracking_code SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_complaints_tracking_code
ON public.complaints (tracking_code);

DROP POLICY IF EXISTS "Complaints public guest create" ON public.complaints;
CREATE POLICY "Complaints public guest create"
ON public.complaints
FOR INSERT
TO anon, authenticated
WITH CHECK (
  user_id IS NULL
  AND length(trim(reporter_name)) >= 2
  AND length(trim(subject)) >= 2
  AND length(trim(description)) >= 5
  AND length(trim(tracking_code)) >= 8
);

-- Allow citizens to upload complaint attachments ONLY under documents/complaints/*
DROP POLICY IF EXISTS "Public upload complaint attachments" ON storage.objects;
CREATE POLICY "Public upload complaint attachments"
ON storage.objects
FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id = 'documents'
  AND name LIKE 'complaints/%'
);

-- Safe non-PII status lookup RPC by exact tracking code
CREATE OR REPLACE FUNCTION public.get_complaint_status_by_code(_tracking_code TEXT)
RETURNS TABLE (
  tracking_code TEXT,
  category TEXT,
  subject TEXT,
  status public.complaint_status,
  admin_note TEXT,
  created_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    c.tracking_code,
    c.category,
    c.subject,
    c.status,
    c.admin_note,
    c.created_at,
    c.resolved_at
  FROM public.complaints c
  WHERE upper(c.tracking_code) = upper(trim(_tracking_code))
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_complaint_status_by_code(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_complaint_status_by_code(TEXT) TO anon, authenticated;
