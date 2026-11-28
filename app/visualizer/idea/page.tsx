import type { Metadata } from "next"
import IdeaCipherVisualizer from "../../../components/symmetric/IdeaCipherVisualizer"
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/visualizer/idea/',
  title: "IDEA Cipher Visualizer | CryptoViz",
  description: "Interactive IDEA cipher visualizer showing the key schedule, eight rounds, modular arithmetic, XOR mixing, and output transform.",
});

export default function IdeaCipherVisualizerPage() {
  return <IdeaCipherVisualizer />
}
