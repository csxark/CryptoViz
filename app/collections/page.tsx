import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import CollectionsClient from './CollectionsClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/collections/',
  title: 'Cryptographic Algorithm Collections | CryptoViz',
  description:
    'Browse curated cryptographic algorithm families—AES modes, SHA hash suites, classical substitution, and post-quantum schemes—contrasting security levels and designs.',
});

export default function CollectionsPage() {
  return <CollectionsClient />;
}
