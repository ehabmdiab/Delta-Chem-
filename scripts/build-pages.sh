#!/usr/bin/env bash
# Builds the static GitHub Pages export into ./out.
#
# A throw-away copy replaces server actions with browser calls to a Supabase
# Edge Function and uses a browser CMS protected by Supabase Auth and RLS.
#
# Usage: NEXT_PUBLIC_BASE_PATH=/Delta-Chem- scripts/build-pages.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="$ROOT/.pages-build"

rm -rf "$WORK" "$ROOT/out"
mkdir -p "$WORK"

tar -C "$ROOT" \
  --exclude=./node_modules --exclude=./.next --exclude=./out \
  --exclude=./.pages-build --exclude=./.git --exclude='./.env*' \
  -cf - . | tar -C "$WORK" -xf -

# Keep dependencies out of the copy; link them in.
ln -s "$ROOT/node_modules" "$WORK/node_modules"

# Only public Supabase connection values may enter the browser build.
if [ -f "$ROOT/.env.local" ]; then
  sed -n '/^NEXT_PUBLIC_SUPABASE_\(URL\|ANON_KEY\)=/p' "$ROOT/.env.local" > "$WORK/.env.production"
fi

rm -rf "$WORK/src/app/admin" "$WORK/src/app/api" "$WORK/tests"
mkdir -p "$WORK/src/app/admin"
cp "$ROOT/src/static-admin/AdminStaticClient.tsx" "$WORK/src/app/admin/AdminStaticClient.tsx"
cat <<'EOF' > "$WORK/src/app/admin/page.tsx"
import AdminStaticClient from './AdminStaticClient';
export default function AdminPage() { return <AdminStaticClient />; }
EOF
mkdir -p "$WORK/src/app/content-manager"
cat <<'EOF' > "$WORK/src/app/content-manager/page.tsx"
import AdminStaticClient from '../admin/AdminStaticClient';
export default function ContentManagerPage() { return <AdminStaticClient />; }
EOF

# Static exports cannot run Next.js Server Actions. Call the hosted email
# function instead; the Brevo API key stays only in its server-side secrets.
if [ -f "$WORK/src/app/actions/contact.ts" ]; then
  cat <<'EOF' > "$WORK/src/app/actions/contact.ts"
export { submitRfqAction, submitContactInquiryAction, submitCareerApplicationAction } from '@/lib/static-inquiry';
export type { ActionResult } from '@/lib/static-inquiry';
EOF
fi

cd "$WORK"
build_cmd() {
  GITHUB_PAGES=true \
  NEXT_PUBLIC_BASE_PATH="${NEXT_PUBLIC_BASE_PATH:-}" \
  NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://ehabmdiab.github.io/Delta-Chem-}" \
    npx next build
}

build_cmd || build_cmd

cp "$WORK/out/index.html" "$WORK/out/404.html" || true
mv "$WORK/out" "$ROOT/out"
touch "$ROOT/out/.nojekyll"
cd "$ROOT"
rm -rf "$WORK"
echo "Static export ready in $ROOT/out"
