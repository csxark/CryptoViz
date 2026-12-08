import CryptoTimeline from '../../components/timeline/CryptoTimeline'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/footer'
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/timeline/',
  title: 'Cryptography Timeline | CryptoViz',
  description: 'Trace cryptography from historical hand ciphers to modern and post-quantum algorithms. Explore a timeline with technical notes and links to visualizers.',
});

export default function TimelinePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#060816] text-zinc-900 dark:text-white transition-colors duration-300">
      <Navbar />

      <div
        className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10"
      >
        <CryptoTimeline />
      </div>

      <Footer />
    </div>
  )
}
