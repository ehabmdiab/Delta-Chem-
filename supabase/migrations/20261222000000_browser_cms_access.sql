-- The static FTP site uses a publishable key and authenticated JWTs.
-- Table grants are deliberately narrow; RLS policies in the initial schema
-- still decide which rows an administrator may change.
GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL ON TABLE public.profiles FROM anon, authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;

REVOKE ALL ON TABLE
  public.categories, public.suppliers, public.products,
  public.articles, public.pages, public.site_settings
FROM anon, authenticated;

GRANT SELECT ON TABLE
  public.categories, public.suppliers, public.products,
  public.articles, public.pages, public.site_settings
TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.categories, public.suppliers, public.products,
  public.articles, public.pages, public.site_settings
TO authenticated;

-- RFQs are delivered by email only. Remove the legacy browser write path.
DROP POLICY IF EXISTS "Allow public visitors to insert RFQ" ON public.rfqs;
REVOKE ALL ON TABLE public.rfqs FROM anon, authenticated;

-- Newly created accounts must never receive an admin role by default.
ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'viewer';

DROP POLICY IF EXISTS "Allow authenticated users to read profiles" ON public.profiles;
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
