import { MetadataRoute } from 'next';
import { dataStore } from '@/lib/data/store';
import { CANONICAL_ORIGIN, canonicalUrl } from '@/lib/seo';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productsData, categories, articles] = await Promise.all([
    dataStore.getProducts(),
    dataStore.getCategories(),
    dataStore.getArticles(),
  ]);

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${CANONICAL_ORIGIN}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: canonicalUrl('/about'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: canonicalUrl('/services'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: canonicalUrl('/products'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: canonicalUrl('/quality-regulatory'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: canonicalUrl('/supply-chain'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: canonicalUrl('/industries'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: canonicalUrl('/partners'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: canonicalUrl('/insights'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: canonicalUrl('/contact'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: canonicalUrl('/careers'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: canonicalUrl('/request-a-quote'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = productsData.products.map((p) => ({
    url: canonicalUrl(`/products/${p.slug}`),
    lastModified: new Date(p.updated_at || p.created_at),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const divisionRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: canonicalUrl(`/divisions/${c.slug}`),
    lastModified: new Date(c.updated_at || c.created_at),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const articleRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
    url: canonicalUrl(`/insights/${a.slug}`),
    lastModified: new Date(a.updated_at || a.created_at),
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  return [...staticRoutes, ...productRoutes, ...divisionRoutes, ...articleRoutes];
}
