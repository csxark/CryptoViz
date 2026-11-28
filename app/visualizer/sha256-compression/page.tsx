import type { Metadata } from "next";
import Sha256CompressionVisualizer from "../../../components/hash/Sha256CompressionVisualizer";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/visualizer/sha256-compression/',
  title: "SHA-256 Compression Round Visualizer | CryptoViz",
  description: "Interactive SHA-256 compression round visualizer showing padding, message schedule, constants, working variables, and final digest.",
});

export default function Sha256CompressionVisualizerPage() {
  return <Sha256CompressionVisualizer />;
}
