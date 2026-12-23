import type { Metadata } from 'next';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { QualityClient } from './QualityClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Quality & Regulatory Compliance | DELTACHEM Egypt',
  description:
    'Pharmacopoeial standards (USP, BP, EP), Egyptian Drug Authority (EDA) compliance, and complete COA & DMF regulatory dossiers supplied by DELTACHEM.',
  path: '/quality-regulatory',
});

export default function QualityRegulatoryPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Quality & Regulatory', path: '/quality-regulatory' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <QualityClient />
    </>
  );
}
