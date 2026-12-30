import Navbar from '../../components/layout/Navbar'
import PinnedCiphers from '../../components/cipher/PinnedCiphers'
import RecentlyViewedCiphers from '../../components/cipher/RecentlyViewedCiphers'
import VisualizerDiscoveryFlow from '../../components/cipher/VisualizerDiscoveryFlow'
import VisualizerDirectoryContent from '../../components/cipher/VisualizerDirectoryContent'
import BreadcrumbJsonLd from '../../components/seo/BreadcrumbJsonLd'
import { CIPHER_REGISTRY } from '../../lib/cipher/registry'
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export default function VisualizerIndex() {
  const cipherSummaries = CIPHER_REGISTRY.map(({ id, name, category }) => ({
    id,
    name,
    category,
  }))

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-100">
      <Navbar />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Visualizers', path: '/visualizer/' },
        ]}
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <header className="max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400">
            Cipher visualizer
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Explore cryptography step by step
          </h1>
          <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            A cryptography visualizer lets you execute encryption, hashing, and key-exchange algorithms interactively in your browser instead of treating cryptographic primitives as a black box.
          </p>
          <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Inspect intermediate states, key schedules, round transformations, hash compression steps, and final outputs side by side. Built for computer-science students, cybersecurity learners, developers, and security enthusiasts, you can use the guided selector or browse directly by learning goal below.
          </p>
        </header>

        <PinnedCiphers ciphers={cipherSummaries} />
        <RecentlyViewedCiphers ciphers={cipherSummaries} />

        <VisualizerDiscoveryFlow />

        <VisualizerDirectoryContent />
      </div>
    </div>
  )
}

export const metadata: Metadata = buildPageMetadata({
  path: '/visualizer/',
  title: 'Cryptography Visualizers: AES, RSA & Hashing | CryptoViz',
  description:
    'Explore interactive cryptography visualizers for AES, RSA, hashing, and key exchange. Follow algorithm steps and inspect transformations in your browser.',
});
