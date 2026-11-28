import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import BenchmarkClient from './BenchmarkClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/benchmark/',
  title: 'Cryptography Performance Benchmark | CryptoViz',
  description:
    'Benchmark symmetric ciphers, hash functions, and public-key algorithms directly in your browser using Web Workers and WebCrypto hardware acceleration.',
});

export default function BenchmarkPage() {
  return <BenchmarkClient />;
}
