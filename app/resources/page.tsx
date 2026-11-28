import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import ResourcesClient from './ResourcesClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/resources/',
  title: 'Cryptography Resources Library — Books, Papers & RFCs | CryptoViz',
  description:
    'Browse curated cryptography textbooks, seminal papers, IETF RFC specifications, NIST guidelines, and open-source implementations filtered by level.',
});

export default function ResourcesPage() {
  return <ResourcesClient />;
}
