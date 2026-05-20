
-- Fix mutable search_path on set_updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- Revoke direct execute on SECURITY DEFINER functions from public/authenticated
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
-- Allow only RLS policies (which run as definer) — keep grant for authenticated needed by policy USING expressions
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated;

-- Tighten storage listing: restrict SELECT to specific path lookups only is non-trivial; instead drop the broad SELECT policy
-- Public read remains possible via direct URLs since bucket is public.
DROP POLICY IF EXISTS "Product images public read" ON storage.objects;
