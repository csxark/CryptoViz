import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import EducationalContent from '@/components/seo/EducationalContent';
import BreadcrumbJsonLd from '@/components/seo/BreadcrumbJsonLd';
import MerkleClient from './MerkleClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/merkle/',
  title: 'Merkle Tree & Inclusion Proof Visualizer | CryptoViz',
  description:
    'Build binary Merkle hash trees interactively, edit leaf payloads to inspect hash propagation, and generate logarithmic O(log n) inclusion proofs.',
});

export default function MerklePage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Merkle Tree Visualizer', path: '/merkle/' },
        ]}
      />
      <MerkleClient />
      <EducationalContent
        sections={[
          {
            heading: 'How a binary Merkle tree commits to data',
            paragraphs: [
              'A Merkle tree hashes each data block into a leaf digest and then repeatedly hashes adjacent pairs of digests until a single Merkle root remains. Changing even one bit in any leaf alters every ancestor hash along the path to the root, turning the root into a compact integrity commitment over the entire dataset.',
            ],
          },
          {
            heading: 'Inclusion proofs, security properties, and real-world use',
            paragraphs: [
              'To prove that a specific leaf belongs to a tree of n leaves, a verifier only needs the leaf value and the O(log n) sibling hashes along its path to the root. Security relies on the collision and second-preimage resistance of the underlying hash function and proper domain separation between leaf and internal-node hashes.',
            ],
            bullets: [
              'Git repositories use hash trees to verify commit, tree, and blob integrity across distributed clones.',
              'Certificate Transparency logs publish append-only Merkle trees so browsers can audit TLS certificates.',
              'Blockchain light clients verify transaction membership using compact Merkle audit paths without downloading every block.',
              'Limitations: raw Merkle trees without domain-separation prefixes can suffer second-preimage attacks if internal nodes are mistaken for leaves.',
            ],
            links: [
              { href: '/visualizer/merkle-proof/', label: 'Inspect step-by-step Merkle proof verification' },
              { href: '/visualizer/sha256/', label: 'Explore SHA-256 hashing step by step' },
              { href: '/hash-collision/', label: 'Test birthday-bound hash collisions' },
              { href: '/bloom-filter/', label: 'Compare probabilistic set membership with Bloom filters' },
            ],
          },
        ]}
      />
    </>
  );
}
