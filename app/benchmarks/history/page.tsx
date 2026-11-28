import type { Metadata } from "next"
import BenchmarkHistoryTimeline from "../../../components/benchmark/BenchmarkHistoryTimeline"
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/benchmarks/history/',
  title: "Benchmark History Timeline | CryptoViz",
  description: "Interactive benchmark history timeline for cryptographic algorithms, showing throughput, latency, memory, trend labels, and summaries.",
  noIndex: true,
});

export default function BenchmarkHistoryTimelinePage() {
  return <BenchmarkHistoryTimeline />
}
