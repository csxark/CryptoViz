import type { Metadata } from 'next';
import React from 'react';
import { NTTVisualizer } from '@/components/pqc/NTTVisualizer';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/ntt-visualizer/',
  title: 'Ring-LWE & Module-LWE NTT Visualizer | CryptoViz',
  description:
    'Explore the Number Theoretic Transform (NTT) polynomial multiplication engine powering NIST post-quantum standards ML-KEM (Kyber) and ML-DSA (Dilithium).',
});

export default function NTTVisualizerPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Ring-LWE & Module-LWE Polynomial Ring NTT Laboratory</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Explore the number theoretic transform engine powering NIST post-quantum cryptographic standards like ML-KEM (Kyber) and ML-DSA (Dilithium).
        </p>
      </div>

      <NTTVisualizer />
    </div>
  );
}
