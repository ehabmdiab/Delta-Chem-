# Set up the DELTACHEM database

1. Use the existing Supabase project. Its URL and publishable key are configured locally in the ignored `.env.local`. Add its service role key to `.env.local` and to the server deployment secrets. Keep this key server-only.
2. Run `migrations/20261012000000_init_deltachem_schema.sql` in the project's SQL editor, then `migrations/20261220000000_grant_data_api_access.sql`, then `seed.sql` once. The grant migration is also safe to run against an existing installation that reports `permission denied for table ...`. The seed is idempotent and preserves existing rows. For the static FTP site, also run `migrations/20261222000000_browser_cms_access.sql` once. This grants published content reads to visitors and content editing to authenticated administrators, subject to RLS. It removes the old RFQ database insert path.
3. In Authentication, create the administrator user. Copy that user's UUID and run:

   ```sql
   INSERT INTO public.profiles (id, display_name, role)
   VALUES ('REPLACE_WITH_AUTH_USER_UUID', 'DELTACHEM Admin', 'admin')
   ON CONFLICT (id) DO UPDATE SET role = 'admin';
   ```

4. Sign in at `/admin-login`. The admin pages and APIs require an authenticated profile with role `admin`.

## Static FTP deployment

The static export keeps `/admin`, `/admin-login`, and the contact, quotation, and career forms. It uses the Supabase publishable key in the browser. The admin checks the signed-in user's profile; PostgreSQL grants and RLS enforce each content write. Never put a service role key or a Brevo key into a `NEXT_PUBLIC_` variable or the FTP files. Obfuscation is not a substitute for server-side secrets.

The forms call the `send-inquiry` Supabase Edge Function. Deploy `functions/send-inquiry/index.ts` with `verify_jwt = false` as declared in `config.toml`. Set these function secrets in Supabase **Edge Functions → Secrets**:

- `BREVO_API_KEY`: the transactional email API key.
- `BREVO_SENDER_EMAIL`: a sender address verified in Brevo.
- `BREVO_SENDER_NAME`: optional display name.
- `ALLOWED_ORIGINS`: comma-separated exact origins, normally `https://deltachem.com.eg,https://www.deltachem.com.eg` (include a local origin only when testing).

The function validates contact fields, validates PDF structure and active content on the hosted side, and sends mail directly to the fixed Sales, Procurement, or HR recipients. It does not save email or application records in Supabase. Brevo transactional sending must be activated in its dashboard; a valid key alone does not activate it.

Build the site with `NEXT_PUBLIC_BASE_PATH='' NEXT_PUBLIC_SITE_URL='https://deltachem.com.eg' scripts/build-pages.sh`. The script copies only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from ignored `.env.local` into its temporary build. Upload the generated `out/` contents to the website document root only after backing up the existing files.

Run `node scripts/generate-supabase-seed.cjs` after changing bundled starter data, before applying the seed to a new project. An existing database keeps its edited rows.

The static export starts with bundled content and fetches published products, categories, suppliers, and articles from Supabase in the browser. Content created in admin appears in public listings without rebuilding. Newly created products and articles use the `/products/live/?slug=...` and `/insights/live/?slug=...` detail routes. A full Next.js server deployment continues to use its server-side data store and API routes. No project or credentials are created by these repository files.
