import type { Metadata } from 'next';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { AboutClient } from './AboutClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'About DELTACHEM | Certified Raw Materials Supplier in Egypt',
  description:
    'Discover DELTACHEM: Egypt’s trusted supplier of active pharmaceutical ingredients, excipients, and specialty chemicals, led by Dr. Abdelhamid Aboelala.',
  path: '/about',
});

export default function AboutPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <AboutClient />
    </>
  );
}
