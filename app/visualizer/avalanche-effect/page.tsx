import type { Metadata } from "next";
import AvalancheEffectVisualizer from "../../../components/visualizers/AvalancheEffectVisualizer";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/visualizer/avalanche-effect/',
  title: "Avalanche Effect: Cryptographic Diffusion | CryptoViz",
  description: "Interactive avalanche effect visualizer showing bit differences, heatmap propagation, and round statistics after a one-bit input change.",
});

export default function AvalancheEffectVisualizerPage() {
  return <AvalancheEffectVisualizer />;
}
