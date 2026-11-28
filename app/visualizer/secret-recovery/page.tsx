import SecretRecoveryVisualizer from "@/components/SecretRecoveryVisualizer";
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: "/visualizer/secret-recovery/",
  title: "Shamir Secret Sharing & Secret Recovery Visualizer | CryptoViz",
  description: "Split a secret into threshold shares and reconstruct it step-by-step using Lagrange polynomial interpolation in an interactive Shamir Secret Sharing lab.",
});

export default function SecretRecoveryPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-4xl font-bold mb-4">
        🔐 Interactive Secret Recovery Simulator
      </h1>

      <p className="text-gray-600 dark:text-gray-300 mb-8">
        Learn how Shamir's Secret Sharing reconstructs a secret from multiple
        shares through an interactive simulation.
      </p>

      <SecretRecoveryVisualizer />
    </div>
  );
}