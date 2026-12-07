import EMVExplorer from '@/components/emv/EMVExplorer';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/footer';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/emv/',
  title: 'EMV Payment Cryptography and ARQC Explorer | CryptoViz',
  description: 'Explore EMV payment cryptography, ARQC and ARPC cryptograms, issuer authentication, key diversification, and transaction flows in an interactive guide.',
});

export default function EMVPage() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-[#060816] text-zinc-900 dark:text-white transition-colors duration-300">
      <Navbar />

      <div
        className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10"
      >
        <EMVExplorer />
      </div>

      <Footer />
    </div>
  );
}
