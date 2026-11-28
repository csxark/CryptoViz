import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import HomomorphicClient from './HomomorphicClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/homomorphic/',
  title: 'Homomorphic Encryption Workbench | CryptoViz',
  description:
    'Experiment with partially and somewhat homomorphic encryption schemes to compute additions and multiplications directly over encrypted ciphertexts.',
});

export default function HomomorphicPage() {
  return <HomomorphicClient />;
}
