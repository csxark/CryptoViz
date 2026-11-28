import type { Metadata } from "next";
import ReliabilityBaselineDashboard from "../../../components/quality/ReliabilityBaselineDashboard";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/quality/reliability/',
  title: "Reliability Baseline | CryptoViz",
  description: "CryptoViz reliability baseline for correctness, tests, accessibility, security, performance, documentation, and release quality checks.",
  noIndex: true,
});

export default function ReliabilityBaselinePage() {
  return <ReliabilityBaselineDashboard />;
}
