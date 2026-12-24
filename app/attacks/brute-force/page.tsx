import type { Metadata } from "next";
import BruteForceSimulator from "../../../components/attacks/BruteForceSimulator";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/brute-force/',
  title: "Brute Force Attack Time Estimator | CryptoViz",
  description: "Interactive educational simulator for estimating the time required to brute-force a password based on length, character complexity, and computing power.",
});

export default function BruteForcePage() {
  return (
    <div className="bg-slate-950">
      <BruteForceSimulator />
    </div>
  );
}
