import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { dataStore } from '@/lib/data/store';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
  safeJsonLd,
  truncateAtWord,
} from '@/lib/seo';
import { DivisionPageClient } from './DivisionPageClient';

export async function generateStaticParams() {
  const categories = await dataStore.getCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await dataStore.getCategoryBySlug(slug);

  if (!category) {
    return buildPageMetadata({
      title: 'Division Not Found | DELTACHEM',
      description: 'The requested raw material division could not be found.',
      path: `/divisions/${slug}`,
      noIndex: true,
    });
  }

  const { products } = await dataStore.getProducts({ categorySlug: slug });
  const rawDescription =
    category.description
      ? `${category.description.replace(/\.+$/, '')}. Explore ${products.length} certified products supplied by DELTACHEM in Egypt & MENA.`
      : `Explore ${products.length} certified ${category.name} supplied by DELTACHEM in Egypt and the MENA region with COA & regulatory support.`;

  const title =
    category.name.length <= 44
      ? `${category.name} | DELTACHEM Egypt`
      : `${category.name} | DELTACHEM`;

  return buildPageMetadata({
    title: truncateAtWord(title, 64),
    description: truncateAtWord(rawDescription, 160),
    path: `/divisions/${category.slug}`,
  });
}

export default async function DivisionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await dataStore.getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const { products } = await dataStore.getProducts({ categorySlug: slug });
  const path = `/divisions/${category.slug}`;
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    { name: category.name, path },
  ]);
  const collection = buildCollectionPageJsonLd(
    category.name,
    category.description || `Explore ${category.name} supplied by DELTACHEM.`,
    path,
    products.length
  );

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
      <DivisionPageClient category={category} products={products} />
    </>
  );
}
