import type { Metadata } from 'next';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { CareersPageClient } from './CareersPageClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Careers at DELTACHEM | Work with Us in Egypt',
  description:
    'Join DELTACHEM in pharmaceutical, veterinary, cosmetic, and nutraceutical raw material distribution and logistics. Send your CV to Hr@deltachem.com.eg.',
  path: '/careers',
});

export default function CareersPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Careers', path: '/careers' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <CareersPageClient />
    </>
  );
}
