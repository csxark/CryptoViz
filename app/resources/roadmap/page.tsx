import type { Metadata } from "next";
import InteractiveCryptographyRoadmap from "../../../components/resources/InteractiveCryptographyRoadmap";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/resources/roadmap/',
  title: "Interactive Cryptography Roadmap | CryptoViz",
  description: "Interactive cryptography learning roadmap with progress tracking, prerequisites, filters, and recommended next steps.",
});

export default function InteractiveCryptographyRoadmapPage() {
  return <InteractiveCryptographyRoadmap />;
}
