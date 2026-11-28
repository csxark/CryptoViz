import type { Metadata } from "next";
import VisualizationDevelopmentGuide from "../../../components/docs/VisualizationDevelopmentGuide";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/docs/visualization-development-guide/',
  title: "Visualization Development Guide | CryptoViz",
  description: "Interactive guide for building educational cryptography visualizations in CryptoViz.",
});

export default function VisualizationDevelopmentGuidePage() {
  return <VisualizationDevelopmentGuide />;
}
