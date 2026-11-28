import type { Metadata } from "next";
import SipHashVisualizer from "../../../components/hash/SipHashVisualizer";
import { buildPageMetadata } from '@/lib/seo/site';
export const metadata: Metadata = buildPageMetadata({
  path: '/visualizer/siphash/',
  title: "SipHash Visualizer | CryptoViz",
  description: "Interactive SipHash visualizer with keyed hashing controls, message blocks, state trace, and educational documentation.",
});
export default function SipHashVisualizerPage() {
  return <SipHashVisualizer />;
}
