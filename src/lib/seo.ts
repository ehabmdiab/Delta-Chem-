import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import type { Article, Product } from '@/types';

/**
 * Production canonical origin for DELTACHEM.
 * All canonicals, sitemap URLs, robots.txt sitemap reference, OpenGraph URLs,
 * structured data, and llms.txt always point to this origin.
 */
export const CANONICAL_ORIGIN = 'https://deltachem.com.eg';

/**
 * Only production builds targeting https://deltachem.com.eg should be indexed.
 * GitHub Pages or staging preview builds emit noindex, nofollow.
 */
const configuredSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || CANONICAL_ORIGIN
).replace(/\/+$/, '');

export const IS_INDEXABLE_BUILD = configuredSiteUrl === CANONICAL_ORIGIN;

export const DEFAULT_OG_IMAGE = {
  url: `${CANONICAL_ORIGIN}/images/deltachem-harvest-building.jpg`,
  width: 1920,
  height: 1080,
  alt: 'DELTACHEM — Pharmaceutical, Veterinary, Cosmetic & Nutraceutical Raw Materials in Egypt',
};

const BRAND_NAME = siteConfig.name;

/** Build an absolute canonical URL on https://deltachem.com.eg. */
export function canonicalUrl(path = '/'): string {
  if (!path || path === '/') return `${CANONICAL_ORIGIN}/`;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${CANONICAL_ORIGIN}${normalized.replace(/\/+$/, '')}`;
}

/** Trim text safely at a word boundary without cutting mid-word. */
export function truncateAtWord(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const base = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[,;:\-–—\s]+$/, '')}…`;
}

export interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
  image?: {
    url: string;
    width?: number;
    height?: number;
    alt?: string;
  };
}

/**
 * Build consistent Next.js Metadata with canonical URL, OpenGraph, Twitter Card,
 * and environment-aware robots directives (indexing only on production deltachem.com.eg).
 */
export function buildPageMetadata({
  title,
  description,
  path,
  type = 'website',
  publishedTime,
  modifiedTime,
  noIndex = false,
  image,
}: PageMetadataOptions): Metadata {
  const url = canonicalUrl(path);
  const ogImage = image
    ? {
        url: image.url.startsWith('http') ? image.url : `${CANONICAL_ORIGIN}${image.url}`,
        width: image.width ?? 1200,
        height: image.height ?? 630,
        alt: image.alt ?? title,
      }
    : DEFAULT_OG_IMAGE;

  const shouldIndex = IS_INDEXABLE_BUILD && !noIndex;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    robots: shouldIndex
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        }
      : {
          index: false,
          follow: false,
          noarchive: true,
          nosnippet: true,
        },
    openGraph: {
      title,
      description,
      url,
      siteName: BRAND_NAME,
      locale: 'en_US',
      type,
      images: [ogImage],
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
  };
}

/**
 * Build unique, search-friendly title and meta description for a product page.
 * Avoids duplicated category-only descriptions across the 169-product catalog.
 */
export function buildProductSeo(product: Product): { title: string; description: string } {
  const cleanName = product.name.replace(/\s+/g, ' ').trim();
  const baseTitle = product.seo_title?.trim() || cleanName;
  const fullTitle =
    baseTitle.length <= 44
      ? `${baseTitle} | DELTACHEM Egypt`
      : baseTitle.length <= 52
        ? `${baseTitle} | DELTACHEM`
        : truncateAtWord(baseTitle, 64);

  if (product.seo_description?.trim()) {
    return {
      title: fullTitle,
      description: truncateAtWord(product.seo_description, 160),
    };
  }

  const grade = product.pharmacopoeia_standards || product.grade_spec || '';
  const casPart = product.cas_number ? ` (CAS ${product.cas_number})` : '';
  const categoryPart = product.category?.name ? ` in ${product.category.name}` : '';
  const gradePart = grade ? ` Grade: ${grade}.` : '';
  const applicationPart = product.application
    ? ` ${product.application.replace(/\.+$/, '')}.`
    : '';

  const composed =
    `Source ${cleanName}${casPart}${categoryPart} from DELTACHEM Egypt.${gradePart}${applicationPart} COA & DMF documentation available for Egypt & MENA B2B supply.`
      .replace(/\s+/g, ' ')
      .trim();

  return {
    title: fullTitle,
    description: truncateAtWord(composed, 160),
  };
}

/** Safely serialize JSON-LD for inline <script type="application/ld+json">. */
export function safeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  const { contact, socials } = siteConfig;
  const cairo = contact.locations[0];
  const ramadan = contact.locations[1];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${CANONICAL_ORIGIN}/#organization`,
        name: siteConfig.name,
        legalName: siteConfig.fullName,
        url: CANONICAL_ORIGIN,
        logo: `${CANONICAL_ORIGIN}/images/logo-delta-chem.png`,
        image: DEFAULT_OG_IMAGE.url,
        description: siteConfig.description,
        email: contact.email,
        telephone: contact.phoneClean,
        sameAs: [socials.linkedin, socials.facebook],
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'sales',
            email: contact.salesEmail,
            telephone: contact.phoneClean,
            areaServed: ['EG', 'MENA'],
            availableLanguage: ['English', 'Arabic'],
          },
          {
            '@type': 'ContactPoint',
            contactType: 'procurement',
            email: contact.procurementEmails[0],
            telephone: contact.phoneSecondaryClean,
            areaServed: 'Worldwide',
            availableLanguage: ['English', 'Arabic'],
          },
          {
            '@type': 'ContactPoint',
            contactType: 'human resources',
            email: contact.hrEmail,
            availableLanguage: ['English', 'Arabic'],
          },
        ],
        department: [
          {
            '@type': 'LocalBusiness',
            '@id': `${CANONICAL_ORIGIN}/#cairo-office`,
            name: `${siteConfig.name} — ${cairo.title}`,
            address: {
              '@type': 'PostalAddress',
              streetAddress: cairo.address,
              addressLocality: 'Cairo',
              addressCountry: 'EG',
            },
            telephone: cairo.landlines[0].tel,
            email: contact.email,
            openingHours: 'Su-Th 09:00-17:00',
            url: canonicalUrl('/contact'),
          },
          {
            '@type': 'LocalBusiness',
            '@id': `${CANONICAL_ORIGIN}/#warehouse-hq`,
            name: `${siteConfig.name} — ${ramadan.title}`,
            address: {
              '@type': 'PostalAddress',
              streetAddress: ramadan.address,
              addressLocality: '10th of Ramadan City',
              addressCountry: 'EG',
            },
            telephone: ramadan.landlines[0].tel,
            email: contact.email,
            openingHours: 'Su-Th 09:00-17:00',
            url: canonicalUrl('/supply-chain'),
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${CANONICAL_ORIGIN}/#website`,
        url: CANONICAL_ORIGIN,
        name: siteConfig.name,
        description: siteConfig.tagline,
        publisher: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${CANONICAL_ORIGIN}/products?search={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function buildProductJsonLd(product: Product): Record<string, unknown> {
  const { description } = buildProductSeo(product);
  const additionalProperty: Array<{ '@type': 'PropertyValue'; name: string; value: string }> = [];

  if (product.cas_number) {
    additionalProperty.push({
      '@type': 'PropertyValue',
      name: 'CAS Number',
      value: product.cas_number,
    });
  }
  if (product.pharmacopoeia_standards || product.grade_spec) {
    additionalProperty.push({
      '@type': 'PropertyValue',
      name: 'Grade / Pharmacopoeia',
      value: product.pharmacopoeia_standards || product.grade_spec || '',
    });
  }
  if (product.packaging) {
    additionalProperty.push({
      '@type': 'PropertyValue',
      name: 'Packaging',
      value: product.packaging,
    });
  }
  if (product.application) {
    additionalProperty.push({
      '@type': 'PropertyValue',
      name: 'Application',
      value: product.application,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    url: canonicalUrl(`/products/${product.slug}`),
    ...(product.cas_number ? { sku: product.cas_number } : {}),
    ...(product.category?.name ? { category: product.category.name } : {}),
    image: product.image_url
      ? product.image_url.startsWith('http')
        ? product.image_url
        : `${CANONICAL_ORIGIN}${product.image_url}`
      : DEFAULT_OG_IMAGE.url,
    brand: {
      '@type': 'Brand',
      name: product.supplier?.name || siteConfig.name,
    },
    seller: {
      '@id': `${CANONICAL_ORIGIN}/#organization`,
    },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl(`/request-a-quote`),
      availability: 'https://schema.org/InStock',
      priceCurrency: 'USD',
      businessFunction: 'http://purl.org/goodrelations/v1#Sell',
      areaServed: ['EG', 'MENA'],
    },
    ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
  };
}

export function buildArticleJsonLd(article: Article): Record<string, unknown> {
  const imageUrl = article.featured_image
    ? article.featured_image.startsWith('http')
      ? article.featured_image
      : `${CANONICAL_ORIGIN}${article.featured_image}`
    : DEFAULT_OG_IMAGE.url;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.seo_title || article.title,
    description: article.seo_description || article.excerpt || '',
    url: canonicalUrl(`/insights/${article.slug}`),
    image: imageUrl,
    datePublished: article.published_at || article.created_at,
    dateModified: article.updated_at || article.published_at || article.created_at,
    author: {
      '@type': 'Person',
      name: article.author || 'DELTACHEM Regulatory & Technical Team',
    },
    publisher: {
      '@id': `${CANONICAL_ORIGIN}/#organization`,
    },
    articleSection: article.category,
    mainEntityOfPage: canonicalUrl(`/insights/${article.slug}`),
  };
}

export function buildCollectionPageJsonLd(
  name: string,
  description: string,
  path: string,
  itemCount: number
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: canonicalUrl(path),
    isPartOf: {
      '@id': `${CANONICAL_ORIGIN}/#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: itemCount,
    },
  };
}
