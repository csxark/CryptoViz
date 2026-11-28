import type { Metadata } from "next"
import MerkleProofDemo from "../../../components/hash/MerkleProofDemo"
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/visualizer/merkle-proof/',
  title: "Merkle Proof Demonstration | CryptoViz",
  description: "Interactive Merkle proof demonstration showing leaves, tree levels, proof path, and root verification.",
});

export default function MerkleProofDemoPage() {
  return <MerkleProofDemo />
}
