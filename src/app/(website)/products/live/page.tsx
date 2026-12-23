'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { Product } from '@/types';
import { ProductDetailPageClient } from '../[slug]/ProductDetailPageClient';

function LiveProduct() {
  const slug = useSearchParams().get('slug');
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!slug) return;
    let active = true;
    (async () => {
      const client = createClient();
      const { data } = await client.from('products').select('*').eq('slug', slug).eq('is_published', true).maybeSingle();
      if (!active) return;
      if (data) {
        const [category, supplier] = await Promise.all([
          data.category_id ? client.from('categories').select('*').eq('id', data.category_id).eq('is_published', true).maybeSingle() : Promise.resolve({ data: null }),
          data.supplier_id ? client.from('suppliers').select('*').eq('id', data.supplier_id).eq('is_published', true).maybeSingle() : Promise.resolve({ data: null }),
        ]);
        if (active) setProduct({ ...data, category: category.data, supplier: supplier.data } as Product);
      } else if (active) setProduct(null);
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, [slug]);
  if (slug && (loading || (product && product.slug !== slug))) return <p className="p-12 text-center">Loading product…</p>;
  if (!product) return <p className="p-12 text-center">Product not found.</p>;
  return <ProductDetailPageClient key={product.id} product={product} />;
}

export default function LiveProductPage() {
  return <Suspense fallback={<p className="p-12 text-center">Loading product…</p>}><LiveProduct /></Suspense>;
}
