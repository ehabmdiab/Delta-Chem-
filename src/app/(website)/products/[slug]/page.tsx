import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { dataStore } from '@/lib/data/store';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildProductJsonLd,
  buildProductSeo,
  safeJsonLd,
} from '@/lib/seo';
import { ProductDetailPageClient } from './ProductDetailPageClient';

export async function generateStaticParams() {
  const { products } = await dataStore.getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await dataStore.getProductBySlug(slug);

  if (!product) {
    return buildPageMetadata({
      title: 'Product Not Found | DELTACHEM',
      description: 'The requested raw material product could not be found in the DELTACHEM catalog.',
      path: `/products/${slug}`,
      noIndex: true,
    });
  }

  const { title, description } = buildProductSeo(product);

  return buildPageMetadata({
    title,
    description,
    path: `/products/${product.slug}`,
    ...(product.image_url ? { image: { url: product.image_url, alt: product.name } } : {}),
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await dataStore.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const breadcrumbItems = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    ...(product.category
      ? [{ name: product.category.name, path: `/divisions/${product.category.slug}` }]
      : []),
    { name: product.name, path: `/products/${product.slug}` },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(buildBreadcrumbJsonLd(breadcrumbItems)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(buildProductJsonLd(product)) }}
      />
      <ProductDetailPageClient product={product} />
    </>
  );
}
