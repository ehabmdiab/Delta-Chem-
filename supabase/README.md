# Set up the DELTACHEM database

1. Use the existing Supabase project. Its URL and publishable key are configured locally in the ignored `.env.local`. Add its service role key to `.env.local` and to the server deployment secrets. Keep this key server-only.
2. Run `migrations/20261012000000_init_deltachem_schema.sql` in the project's SQL editor, then `migrations/20261220000000_grant_data_api_access.sql`, then `seed.sql` once. The grant migration is also safe to run against an existing installation that reports `permission denied for table ...`. The seed is idempotent and preserves existing rows.
3. In Authentication, create the administrator user. Copy that user's UUID and run:

   ```sql
   INSERT INTO public.profiles (id, display_name, role)
   VALUES ('REPLACE_WITH_AUTH_USER_UUID', 'DELTACHEM Admin', 'admin')
   ON CONFLICT (id) DO UPDATE SET role = 'admin';
   ```

4. Sign in at `/admin-login`. The admin pages and APIs require an authenticated profile with role `admin`.

Run `node scripts/generate-supabase-seed.cjs` after changing bundled starter data, before applying the seed to a new project. An existing database keeps its edited rows.

The static GitHub Pages export uses bundled starter content and omits admin/API routes. A full Next.js server deployment uses Supabase. No project or credentials are created by these repository files.
