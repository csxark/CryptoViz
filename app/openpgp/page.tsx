import OpenPGPExplorer from '@/components/openpgp/OpenPGPExplorer';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/footer';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/openpgp/',
  title: 'OpenPGP Explorer: Sign, Compress & Encrypt | CryptoViz',
  description: 'Inspect the RFC 4880 and RFC 9580 OpenPGP pipeline: signing, DEFLATE compression, AES session-key encryption, and packet trees step by step.',
});

export default function OpenPGPPage() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-[#060816] text-zinc-900 dark:text-white transition-colors duration-300">
      <Navbar />

      <div
        className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10"
      >
        <OpenPGPExplorer />
      </div>

      <Footer />
    </div>
  );
}
