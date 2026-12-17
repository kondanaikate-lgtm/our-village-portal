-- Ensure personnel_departments exists and add personnel_layout setting to site_settings

CREATE TABLE IF NOT EXISTS public.personnel_departments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.personnel_departments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Departments public read" ON public.personnel_departments;
CREATE POLICY "Departments public read"
ON public.personnel_departments FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Departments admin write" ON public.personnel_departments;
CREATE POLICY "Departments admin write"
ON public.personnel_departments FOR ALL
TO authenticated
USING (public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'::public.app_role));

DROP TRIGGER IF EXISTS update_personnel_departments_updated_at ON public.personnel_departments;
CREATE TRIGGER update_personnel_departments_updated_at
BEFORE UPDATE ON public.personnel_departments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS personnel_layout text NOT NULL DEFAULT 'hierarchy';
