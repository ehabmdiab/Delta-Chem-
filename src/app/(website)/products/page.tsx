import React from 'react';
import type { Metadata } from 'next';
import { dataStore } from '@/lib/data/store';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
  safeJsonLd,
} from '@/lib/seo';
import { Container } from '@/components/atoms/Container';
import { ProductsHeaderClient } from './ProductsHeaderClient';
import { ProductsCatalogClient } from './ProductsCatalogClient';

const TITLE = 'Raw Materials Catalog | DELTACHEM Egypt & MENA';
const DESCRIPTION =
  'Browse DELTACHEM’s directory of Active Pharmaceutical Ingredients (APIs), excipients, nutraceuticals, veterinary APIs, and cosmetic raw materials.';

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/products',
});

export default async function ProductsPage() {
  const categories = await dataStore.getCategories();
  const { products } = await dataStore.getProducts();

  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
  ]);
  const collection = buildCollectionPageJsonLd(TITLE, DESCRIPTION, '/products', products.length);

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(collection) }}
      />
      <Container size="lg" className="space-y-8">
        {/* Page Header */}
        <ProductsHeaderClient />

        {/* Filter & Results Panel */}
        <ProductsCatalogClient products={products} categories={categories} />
      </Container>
    </div>
  );
}
