import type { Metadata } from 'next'
import Ff1Playground from '../../components/fpe/Ff1Playground'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/footer'
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/fpe-playground/',
  title: 'Format-Preserving Encryption (FF1) | CryptoViz',
  description: 'Explore FF1 format-preserving encryption with a Feistel-round trace. See how ciphertext can retain an input format, and learn this demo’s limits.',
});

export default function FpePlaygroundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Navbar />
      <div className="flex-1">
        <Ff1Playground />
      </div>
      <Footer />
    </div>
  )
}
