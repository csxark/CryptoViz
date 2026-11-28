import type { Metadata } from 'next';
import { buildPageMetadata, canonicalUrl, SITE_NAME, SITE_URL } from '@/lib/seo/site';
import { LEARNING_PATHS } from '@/lib/learning-paths/data';
import LearningPathsClient from './LearningPathsClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/learning-paths/',
  title: 'Interactive Cryptography Learning Paths | CryptoViz',
  description:
    'Follow structured cryptography learning paths from encoding and classical ciphers through AES, RSA, hashing, TLS 1.3, and post-quantum security with quizzes.',
});

export default function LearningPathsPage() {
  const courseListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'CryptoViz Cryptography Learning Paths',
    url: canonicalUrl('/learning-paths/'),
    itemListElement: LEARNING_PATHS.map((path, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Course',
        '@id': `${canonicalUrl(`/learning-paths/${path.id}/`)}#course`,
        url: canonicalUrl(`/learning-paths/${path.id}/`),
        name: path.title,
        description: path.fullDescription,
        educationalLevel: path.difficulty,
        provider: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        },
        offers: {
          '@type': 'Offer',
          category: 'Free',
          price: '0.00',
          priceCurrency: 'USD',
        },
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'online',
        },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseListJsonLd) }}
      />
      <LearningPathsClient />
    </>
  );
}
