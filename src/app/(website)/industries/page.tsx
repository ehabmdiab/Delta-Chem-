import type { Metadata } from 'next';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { IndustriesClient } from './IndustriesClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Industries We Serve | DELTACHEM Egypt',
  description:
    'Tailored raw material portfolios for Human Pharmaceuticals, Nutraceuticals, Veterinary Health, Cosmeceuticals, and Functional Foods across Egypt & MENA.',
  path: '/industries',
});

export default function IndustriesPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Industries', path: '/industries' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <IndustriesClient />
    </>
  );
}
