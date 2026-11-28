import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import ThresholdCryptoClient from './ThresholdCryptoClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/threshold-crypto/',
  title: 'Threshold Cryptography & Distributed Key Generation | CryptoViz',
  description:
    'Simulate Pedersen Distributed Key Generation (DKG), Lagrange interpolation, and threshold Schnorr multi-party signatures interactively in your browser.',
});

export default function ThresholdCryptoPage() {
  return <ThresholdCryptoClient />;
}
