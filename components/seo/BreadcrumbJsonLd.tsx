import { canonicalUrl } from '@/lib/seo/site';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

/**
 * Renders valid schema.org BreadcrumbList JSON-LD for canonical CryptoViz routes.
 */
export default function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  if (items.length === 0) return null;

  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
