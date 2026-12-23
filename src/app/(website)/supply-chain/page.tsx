import type { Metadata } from 'next';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { SupplyChainClient } from './SupplyChainClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Supply Chain & GDP Warehousing | DELTACHEM Egypt',
  description:
    'Discover DELTACHEM’s GDP-compliant pharmaceutical supply chain and climate-controlled warehousing in Egypt via sister company Harvest Pharma Logistics.',
  path: '/supply-chain',
});

export default function SupplyChainPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Supply Chain', path: '/supply-chain' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <SupplyChainClient />
    </>
  );
}
