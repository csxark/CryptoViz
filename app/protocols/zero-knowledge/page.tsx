import type { Metadata } from "next";
import SigmaProtocolPlayground from "../../../components/protocols/SigmaProtocolPlayground";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/protocols/zero-knowledge/',
  title: "Zero-Knowledge Proof Playground | CryptoViz",
  description: "Interactive Schnorr sigma-protocol playground covering completeness, soundness, zero-knowledge simulation, extraction, and Fiat-Shamir.",
});

export default function ZeroKnowledgeProofPlaygroundPage() {
  return <SigmaProtocolPlayground />;
}
