export function productHref(slug: string): string {
  return process.env.NEXT_PUBLIC_STATIC_SITE === 'true'
    ? `/products/live/?slug=${encodeURIComponent(slug)}`
    : `/products/${slug}`;
}

export function articleHref(slug: string): string {
  return process.env.NEXT_PUBLIC_STATIC_SITE === 'true'
    ? `/insights/live/?slug=${encodeURIComponent(slug)}`
    : `/insights/${slug}`;
}
