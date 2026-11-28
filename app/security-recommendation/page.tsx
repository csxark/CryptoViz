import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import SecurityRecommendationClient from './SecurityRecommendationClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/security-recommendation/',
  title: 'Security Architecture Advisor | CryptoViz',
  description:
    'Legacy algorithm migration notes. Visit the interactive CryptoViz Algorithm Advisor for modern cipher and key-length selection.',
  noIndex: true,
});

export default function SecurityRecommendationPage() {
  return <SecurityRecommendationClient />;
}
