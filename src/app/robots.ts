import { MetadataRoute } from 'next';
import { CANONICAL_ORIGIN, IS_INDEXABLE_BUILD } from '@/lib/seo';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  if (!IS_INDEXABLE_BUILD) {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
      sitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/admin-login/', '/content-manager/', '/api/', '/products/live/', '/insights/live/'],
      },
      {
        userAgent: ['OAI-SearchBot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'],
        allow: ['/', '/llms.txt'],
        disallow: ['/admin/', '/admin-login/', '/content-manager/', '/api/'],
      },
    ],
    sitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
    host: CANONICAL_ORIGIN,
  };
}
