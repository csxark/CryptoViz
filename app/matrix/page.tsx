import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import MatrixClient from './MatrixClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/matrix/',
  title: 'Cryptographic Algorithm Compatibility Matrix | CryptoViz',
  description:
    'Compare symmetric ciphers, hashes, and public-key schemes across block size, key length, security classification, speed, and real-world deployment fit.',
});

export default function MatrixPage() {
  return <MatrixClient />;
}
