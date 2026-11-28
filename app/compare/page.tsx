import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import CompareClient from './CompareClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/compare/',
  title: 'Compare Cryptographic Algorithms Side-by-Side | CryptoViz',
  description:
    'Run identical inputs through two cryptographic algorithms side-by-side to compare key schedules, output length, execution speed, and security properties.',
});

export default function ComparePage() {
  return <CompareClient />;
}
