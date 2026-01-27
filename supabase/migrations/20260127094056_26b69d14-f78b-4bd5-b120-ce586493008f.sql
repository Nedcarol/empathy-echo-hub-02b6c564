-- Fix overly permissive RLS policies

-- Drop and recreate donations INSERT policy (require user_id for authenticated users, or allow null for guest donations)
DROP POLICY IF EXISTS "Anyone can create donations" ON public.donations;
CREATE POLICY "Authenticated users can create donations" ON public.donations
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND (user_id IS NULL OR auth.uid() = user_id));

-- Drop and recreate donations UPDATE policy (only allow updating own donations or system updates via service role)
DROP POLICY IF EXISTS "System can update donation status" ON public.donations;
CREATE POLICY "Users can update their own donations" ON public.donations
  FOR UPDATE USING (auth.uid() = user_id);

-- Drop and recreate weekly_reports INSERT policy (require user_id match)
DROP POLICY IF EXISTS "System can create reports" ON public.weekly_reports;
CREATE POLICY "Users can create their own reports" ON public.weekly_reports
  FOR INSERT WITH CHECK (auth.uid() = user_id);