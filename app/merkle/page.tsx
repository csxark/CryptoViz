import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import MerkleClient from './MerkleClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/merkle/',
  title: 'Merkle Tree & Inclusion Proof Visualizer | CryptoViz',
  description:
    'Build binary Merkle hash trees interactively, edit leaf payloads to inspect hash propagation, and generate logarithmic O(log n) inclusion proofs.',
});

export default function MerklePage() {
  return <MerkleClient />;
}
