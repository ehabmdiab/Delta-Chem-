'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { Article } from '@/types';
import { ArticleDetailPageClient } from '../[slug]/ArticleDetailPageClient';

function LiveArticle() {
  const slug = useSearchParams().get('slug');
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!slug) return;
    let active = true;
    (async () => {
      const client = createClient();
      const [detail, list] = await Promise.all([
        client.from('articles').select('*').eq('slug', slug).eq('is_published', true).maybeSingle(),
        client.from('articles').select('*').eq('is_published', true).limit(5),
      ]);
      if (active) {
        setArticle(detail.data as Article | null);
        setRelated((list.data || []).filter((item) => item.slug !== slug).slice(0, 3) as Article[]);
        setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [slug]);
  if (slug && (loading || (article && article.slug !== slug))) return <p className="p-12 text-center">Loading article…</p>;
  if (!article) return <p className="p-12 text-center">Article not found.</p>;
  return <ArticleDetailPageClient key={article.id} article={article} relatedArticles={related} />;
}

export default function LiveArticlePage() {
  return <Suspense fallback={<p className="p-12 text-center">Loading article…</p>}><LiveArticle /></Suspense>;
}
