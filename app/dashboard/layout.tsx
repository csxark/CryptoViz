import { Metadata } from 'next';
import React from 'react';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/dashboard/',
  title: "Learning Progress Dashboard | CryptoViz",
  description: "Track your cryptography curriculum progress, challenge accuracy, active streaks, and bookmarked algorithm visualizers.",
  noIndex: true,
});

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
