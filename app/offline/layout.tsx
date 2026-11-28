import { Metadata } from 'next';
import React from 'react';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/offline/',
  title: "Offline Sandbox Access Mode | CryptoViz",
  description: "Access local Web Crypto API implementations, cached laboratory challenges, and structural visualizer modules without an active network connection.",
  noIndex: true,
});

export default function OfflineLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
