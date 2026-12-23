'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductFilterPanel } from '@/components/organisms/ProductFilterPanel';
import type { Category, Product } from '@/types';
import { useLiveContent } from '@/lib/use-live-content';

interface ProductsCatalogClientProps {
  products: Product[];
  categories: Category[];
}

/**
 * Reads `?category=` / `?search=` on the client so the products page stays
 * statically renderable (required for the GitHub Pages export).
 */
function CatalogWithQuery({ products, categories }: ProductsCatalogClientProps) {
  const params = useSearchParams();
  const category = params.get('category') ?? undefined;
  const search = params.get('search') ?? undefined;
  const group = params.get('group') ?? undefined;

  return (
    <ProductFilterPanel
      key={`${category ?? ''}|${search ?? ''}|${group ?? ''}`}
      initialProducts={products}
      categories={categories}
      initialCategorySlug={category}
      initialSearchQuery={search}
      initialGroup={group}
    />
  );
}

export function ProductsCatalogClient(props: ProductsCatalogClientProps) {
  const products = useLiveContent('products', props.products);
  const categories = useLiveContent('categories', props.categories);
  return (
    <Suspense
      fallback={
        <ProductFilterPanel initialProducts={products} categories={categories} />
      }
    >
      <CatalogWithQuery products={products} categories={categories} />
    </Suspense>
  );
}
