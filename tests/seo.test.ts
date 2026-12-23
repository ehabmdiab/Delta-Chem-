import { describe, expect, it } from 'vitest';
import { dataStore } from '@/lib/data/store';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildProductJsonLd,
  buildProductSeo,
  CANONICAL_ORIGIN,
  canonicalUrl,
  safeJsonLd,
} from '@/lib/seo';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';

describe('SEO & AEO helpers', () => {
  it('uses https://deltachem.com.eg as canonical origin', () => {
    expect(CANONICAL_ORIGIN).toBe('https://deltachem.com.eg');
    expect(canonicalUrl('/')).toBe('https://deltachem.com.eg/');
    expect(canonicalUrl('/products/')).toBe('https://deltachem.com.eg/products');
    expect(canonicalUrl('about')).toBe('https://deltachem.com.eg/about');
  });

  it('builds complete page metadata with canonical, OG, Twitter, and robots', () => {
    const meta = buildPageMetadata({
      title: 'About DELTACHEM | Egypt',
      description: 'Certified pharmaceutical raw materials supplier in Egypt and MENA.',
      path: '/about',
    });

    expect(meta.alternates?.canonical).toBe('https://deltachem.com.eg/about');
    expect(meta.openGraph?.url).toBe('https://deltachem.com.eg/about');
    expect(meta.openGraph?.images).toBeDefined();
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image' });
    expect(meta.robots).toBeDefined();
  });

  it('marks private pages as noindex, nofollow', () => {
    const meta = buildPageMetadata({
      title: 'Private',
      description: 'Internal page.',
      path: '/admin',
      noIndex: true,
    });
    expect(meta.robots).toMatchObject({ index: false, follow: false });
  });

  it('generates unique, properly sized descriptions for all catalog products', async () => {
    const { products } = await dataStore.getProducts();
    expect(products.length).toBeGreaterThan(0);

    const seenDescriptions = new Set<string>();
    const duplicates: string[] = [];

    for (const product of products) {
      const seo = buildProductSeo(product);
      expect(seo.title.length, `title for ${product.slug}`).toBeGreaterThan(10);
      expect(seo.title.length, `title for ${product.slug}`).toBeLessThanOrEqual(64);
      expect(seo.description.length, `desc for ${product.slug}`).toBeGreaterThanOrEqual(70);
      expect(seo.description.length, `desc for ${product.slug}`).toBeLessThanOrEqual(160);

      if (seenDescriptions.has(seo.description)) {
        duplicates.push(`${product.slug}: ${seo.description}`);
      }
      seenDescriptions.add(seo.description);
    }

    expect(duplicates).toEqual([]);
  });

  it('builds valid JSON-LD graphs and escapes HTML angle brackets', async () => {
    const org = buildOrganizationJsonLd();
    expect(org['@context']).toBe('https://schema.org');
    expect(Array.isArray(org['@graph'])).toBe(true);
    expect(safeJsonLd({ text: '</script>' })).not.toContain('</script>');

    const breadcrumb = buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Products', path: '/products' },
    ]);
    expect(breadcrumb['@type']).toBe('BreadcrumbList');

    const { products } = await dataStore.getProducts({ limit: 1 });
    const productSchema = buildProductJsonLd(products[0]);
    expect(productSchema['@type']).toBe('Product');
    expect(productSchema.url).toBe(canonicalUrl(`/products/${products[0].slug}`));

    const articles = await dataStore.getArticles({ limit: 1 });
    const articleSchema = buildArticleJsonLd(articles[0]);
    expect(articleSchema['@type']).toBe('Article');
  });

  it('outputs sitemap URLs strictly under https://deltachem.com.eg', async () => {
    const entries = await sitemap();
    expect(entries.length).toBeGreaterThan(150);
    for (const entry of entries) {
      expect(entry.url.startsWith(CANONICAL_ORIGIN)).toBe(true);
    }
  });

  it('configures robots.txt with sitemap and AI crawler rules', () => {
    const result = robots();
    expect(result.sitemap).toBe(`${CANONICAL_ORIGIN}/sitemap.xml`);
    expect(Array.isArray(result.rules)).toBe(true);
  });
});
