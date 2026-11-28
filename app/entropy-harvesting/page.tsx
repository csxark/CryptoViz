import type { Metadata } from 'next';
import EntropyConditioner from '@/components/entropy/EntropyConditioner';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/entropy-harvesting/',
  title: 'Physical Entropy Harvesting & Min-Entropy Conditioner | CryptoViz',
  description:
    'Interactive laboratory demonstrating physical entropy collection, min-entropy estimation, and cryptographic conditioning into uniform random bits.',
});

export default function EntropyHarvestingPage() {
  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold font-playfair">Physical Entropy Harvesting & Min-Entropy Conditioner</h1>
      <EntropyConditioner />
    </div>
  );
}
