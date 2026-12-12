import type { Metadata } from 'next';
import { buildPageMetadata, canonicalUrl, SITE_NAME, SITE_URL } from '@/lib/seo/site';
import { LEARNING_PATHS } from '@/lib/learning-paths/data';
import LearningPathsClient from './LearningPathsClient';
import EducationalContent from '@/components/seo/EducationalContent';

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
      <EducationalContent sections={[
        { heading: 'A progression for learning cryptography', paragraphs: ['Begin with number representation, basic probability, and the distinction between encoding, hashing, and encryption. Then study classical ciphers as a way to learn substitution and transposition, before moving to modern symmetric encryption, public-key cryptography, hashes, signatures, and protocols. Each step is easier when you can connect the mathematics to a concrete example.'] },
        { heading: 'Move from foundations to protocols', paragraphs: ['A practical sequence is: understand bytes and modular arithmetic; experiment with classical ciphers; learn AES rounds and modes; study RSA and Diffie-Hellman; add hashing, MACs, and digital signatures; then follow how TLS combines these pieces. Advanced topics can build on that base with attacks, elliptic curves, and post-quantum cryptography.'] },
        { heading: 'Use interactive practice alongside reading', paragraphs: ['Choose a path and lesson to see its prerequisites, examples, and related visualizers. Experiment with toy parameters to build intuition, but treat demonstrations as learning aids: production cryptography should use established protocols and vetted libraries.'], links: [{ href: '/visualizer/', label: 'Explore interactive cryptography visualizers' }, { href: '/encoding/', label: 'Start with data encoding' }, { href: '/modular-arithmetic/', label: 'Practice modular arithmetic' }, { href: '/visualizer/aes/', label: 'Inspect an AES visualization' }, { href: '/visualizer/rsa/', label: 'Explore an RSA visualization' }, { href: '/visualizer/tls13-handshake/', label: 'Follow a TLS 1.3 handshake' }, { href: '/resources/post-quantum/', label: 'Continue with post-quantum resources' }] },
      ]} />
    </>
  );
}
