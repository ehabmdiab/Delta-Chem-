import type { Metadata } from 'next';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { ServicesClient } from './ServicesClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Commercial Models & Services | DELTACHEM Egypt',
  description:
    'Explore DELTACHEM’s B2B services: direct Commission Agency representation, Stock & Trade local warehouse distribution, and EDA regulatory support.',
  path: '/services',
});

export default function ServicesPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <ServicesClient />
    </>
  );
}
