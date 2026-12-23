import type { Metadata } from 'next';
import { dataStore } from '@/lib/data/store';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
  safeJsonLd,
} from '@/lib/seo';
import { InsightsPageClient } from './InsightsPageClient';

const TITLE = 'Insights & Technical Articles | DELTACHEM Egypt';
const DESCRIPTION =
  'Regulatory updates, pharmacopoeial trends, cold chain logistics analysis, and life science market intelligence from DELTACHEM experts.';

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/insights',
});

export default async function InsightsPage() {
  const articles = await dataStore.getArticles();
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Insights', path: '/insights' },
  ]);
  const collection = buildCollectionPageJsonLd(TITLE, DESCRIPTION, '/insights', articles.length);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(collection) }}
      />
      <InsightsPageClient articles={articles} />
    </>
  );
}
