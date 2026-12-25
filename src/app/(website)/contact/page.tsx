import type { Metadata } from 'next';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { ContactPageClient } from './ContactPageClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact DELTACHEM | Cairo Office & 10th of Ramadan HQ',
  description:
    'Contact DELTACHEM: 64 Abdel Aziz Hegazy St, Cairo (055 4334141) & HQ/Warehouse Block 3L06, Al Tajamouat Industrial Park, 10th of Ramadan (055 4334141).',
  path: '/contact',
});

export default function ContactPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Contact', path: '/contact' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <ContactPageClient />
    </>
  );
}
