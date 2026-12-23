# DELTACHEM — Enterprise B2B Life Science Ingredients

Premier B2B pharmaceutical, nutraceutical, veterinary, and cosmeceutical raw materials distributor in Egypt and the MENA region.

## Highlights

- **Cinematic Awwward-Style Preloader**: Custom GSAP preloader featuring molecular particle canvas simulation, authentic DELTACHEM brand logo progressive reveal with dynamic scanline, real readiness detection, and smooth 5-column curtain transition.
- **Bilingual & Bi-directional**: Full English and Arabic (RTL) localization across all pages, navigation, catalog, and status telemetry.
- **Product Catalog & Sourcing Models**: Searchable directory of Active Pharmaceutical Ingredients (APIs), excipients, nutraceuticals, veterinary APIs, and cosmetic actives with dual sourcing model support (Indent vs. Local Ex-Warehouse).
- **Modern Responsive Design**: Built with Next.js 16, Tailwind CSS v4, GSAP, and Framer Motion.

## Development

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Run unit and component test suite
pnpm test

# Type checking & linting
npx tsc --noEmit
pnpm lint
```

## Static hosting

The public website is statically exported and configured for deployment on GitHub Pages at:
**[https://ehabmdiab.github.io/Delta-Chem-/](https://ehabmdiab.github.io/Delta-Chem-/)**

### Local static export build

```bash
NEXT_PUBLIC_BASE_PATH=/Delta-Chem- ./scripts/build-pages.sh
```

For the client FTP document root, use `NEXT_PUBLIC_BASE_PATH='' NEXT_PUBLIC_SITE_URL='https://deltachem.com.eg' ./scripts/build-pages.sh`, then upload the contents of `out/` after backing up the existing files. The static site includes `/admin`, `/admin-login`, and working form clients. Admin writes use Supabase Auth and RLS; email submissions use a Supabase Edge Function with the Brevo key stored as a function secret. Apply the migration and deploy the function in [Supabase setup](supabase/README.md) before publishing. The static export never contains the service role or Brevo key.
