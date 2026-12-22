-- Supabase projects created after the Data API grant change do not grant
-- table privileges automatically. RLS policies alone are not sufficient.
-- The application reads and writes these tables only from its server-side
-- data store, which uses the Supabase secret key (service_role).
GRANT USAGE ON SCHEMA public TO service_role, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.categories,
  public.suppliers,
  public.products,
  public.articles,
  public.rfqs,
  public.site_settings
TO service_role;

-- The signed-in admin checks their profile using the browser session.
GRANT SELECT ON TABLE public.profiles TO authenticated;
