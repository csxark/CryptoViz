import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import { CipherIntegrationDashboard } from "@/components/tests/CipherIntegrationDashboard";
import { requireDevelopment } from "@/lib/devOnly";
import { buildPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = buildPageMetadata({
  path: "/tests/integration/",
  title: "Cipher Integration Test Suite | CryptoViz",
  description:
    "Internal integration diagnostics verifying cipher round-trip integrity, error handling, and Web Worker execution.",
  noIndex: true,
});
export default function IntegrationTestsPage() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans transition-colors duration-300 dark:bg-zinc-950">
      <Navbar />
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Cipher Integration Test Suite
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Automated verification dashboard testing round-trip integrity, error handling, and worker execution across every cipher.
          </p>
        </header>

        <CipherIntegrationDashboard />
      </div>
    </div>
  );
}
