import type { Metadata } from 'next';
import { dataStore } from '@/lib/data/store';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { RequestQuotePageClient } from './RequestQuotePageClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Request a Quote (RFQ) | DELTACHEM Egypt',
  description:
    'Submit an official B2B Request for Quote for active pharmaceutical ingredients, excipients, and specialty chemicals. Fast response from our Cairo team.',
  path: '/request-a-quote',
});

export default async function RequestQuotePage() {
  const { products } = await dataStore.getProducts();
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Request a Quote', path: '/request-a-quote' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <RequestQuotePageClient products={products} />
    </>
  );
}
