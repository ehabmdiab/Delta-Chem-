'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Article, Category, Product, Supplier } from '@/types';

type PublicTable = 'articles' | 'categories' | 'products' | 'suppliers';
type Rows = { articles: Article; categories: Category; products: Product; suppliers: Supplier };

export function useLiveContent<T extends PublicTable>(table: T, initial: Rows[T][]): Rows[T][] {
  const [rows, setRows] = useState(initial);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_STATIC_SITE !== 'true') return;
    let active = true;
    const client = createClient();
    (async () => {
      const { data, error } = await client.from(table).select('*').eq('is_published', true).limit(1000);
      if (error || !active || !data) return;
      if (table === 'products') {
        const [cats, sups] = await Promise.all([
          client.from('categories').select('*').eq('is_published', true).limit(1000),
          client.from('suppliers').select('*').eq('is_published', true).limit(1000),
        ]);
        const enriched = data.map((product) => ({ ...product,
          category: cats.data?.find((category) => category.id === product.category_id) || null,
          supplier: sups.data?.find((supplier) => supplier.id === product.supplier_id) || null,
        }));
        if (active) setRows(enriched as Rows[T][]);
      } else if (active) {
        const ordered = [...data];
        if (table === 'categories') ordered.sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));
        if (table === 'articles') ordered.sort((a, b) => String(b.published_at || '').localeCompare(String(a.published_at || '')));
        setRows(ordered as Rows[T][]);
      }
    })();
    return () => { active = false; };
  }, [table]);
  return rows;
}
