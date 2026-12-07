import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import CollectionsClient from './CollectionsClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/collections/',
  title: 'Cryptographic Algorithm Collections | CryptoViz',
  description:
    'Browse cryptographic algorithm families, including AES modes, hash functions, classical ciphers, and post-quantum schemes, with concise design comparisons.',
});

export default function CollectionsPage() {
  return <CollectionsClient />;
}
