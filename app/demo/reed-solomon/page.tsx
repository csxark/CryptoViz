import React from 'react';
import ReedSolomonDemo from '@/components/ReedSolomonDemo';
import Navbar from '@/components/layout/Navbar';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/demo/reed-solomon/',
  title: 'Reed‑Solomon Error‑Correction Demo',
  description: 'Interactive demonstration of Reed‑Solomon encoding, error injection, and decoding.',
});

export default function ReedSolomonDemoPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <ReedSolomonDemo />
      </div>
    </div>
  );
}
