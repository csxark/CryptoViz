import DHMitMVisualizer from '../../../components/attacks/DHMitMVisualizer'
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/dh-mitm/',
  title: 'Diffie-Hellman MitM Simulator | CryptoViz',
  description: 'Simulate active man-in-the-middle interception and public key substitution in unauthenticated Diffie-Hellman key exchange.',
});

export default function DHMitMPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <DHMitMVisualizer />
    </div>
  )
}
