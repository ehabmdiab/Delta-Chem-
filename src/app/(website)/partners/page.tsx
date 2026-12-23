import type { Metadata } from 'next';
import { dataStore } from '@/lib/data/store';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { PartnersClient } from './PartnersClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Global Partners & Principals | DELTACHEM Egypt',
  description:
    'Discover DELTACHEM’s network of international chemical and API manufacturers. Partner with us to access the Egyptian and MENA pharmaceutical market.',
  path: '/partners',
});

export default async function PartnersPage() {
  const suppliers = await dataStore.getSuppliers();
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Global Partners', path: '/partners' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <PartnersClient suppliers={suppliers} />
    </>
  );
}
