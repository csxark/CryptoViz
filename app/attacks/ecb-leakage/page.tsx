import EcbPatternLeakageSimulator from '../../../components/attacks/EcbPatternLeakageSimulator'
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/ecb-leakage/',
  title: 'ECB Pattern Leakage Simulator | CryptoViz',
  description: 'Interactive demonstration of pattern retention in Electronic Codebook (ECB) mode encryption.',
});

export default function EcbLeakagePage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <EcbPatternLeakageSimulator />
    </div>
  )
}
