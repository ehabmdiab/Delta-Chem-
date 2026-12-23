import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { dataStore } from '@/lib/data/store';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  safeJsonLd,
  truncateAtWord,
} from '@/lib/seo';
import { ArticleDetailPageClient } from './ArticleDetailPageClient';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const articles = await dataStore.getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await dataStore.getArticleBySlug(slug);

  if (!article) {
    return buildPageMetadata({
      title: 'Article Not Found | DELTACHEM',
      description: 'The requested technical article could not be found.',
      path: `/insights/${slug}`,
      noIndex: true,
    });
  }

  const baseTitle = article.seo_title || article.title;
  const title =
    baseTitle.length <= 48 ? `${baseTitle} | DELTACHEM` : truncateAtWord(baseTitle, 64);
  const description = truncateAtWord(
    article.seo_description || article.excerpt || article.title,
    160
  );

  return buildPageMetadata({
    title,
    description,
    path: `/insights/${article.slug}`,
    type: 'article',
    publishedTime: article.published_at || article.created_at,
    modifiedTime: article.updated_at || article.published_at || article.created_at,
    ...(article.featured_image
      ? { image: { url: article.featured_image, alt: article.title } }
      : {}),
  });
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await dataStore.getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const allArticles = await dataStore.getArticles();
  const relatedArticles = allArticles.filter((a) => a.id !== article.id).slice(0, 2);
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Insights', path: '/insights' },
    { name: article.title, path: `/insights/${article.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(buildArticleJsonLd(article)) }}
      />
      <ArticleDetailPageClient article={article} relatedArticles={relatedArticles} />
    </>
  );
}
