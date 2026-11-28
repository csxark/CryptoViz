import type { Metadata } from 'next';
import SteganographyWorkbench from '@/components/stego/SteganographyWorkbench';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/steganography/',
  title: 'Digital Steganography & Covert Channels Lab | CryptoViz',
  description:
    'Experiment with least-significant-bit (LSB) image steganography and covert payload embedding side-by-side with visual bit-plane inspection.',
});

export default function SteganographyPage() {
  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold font-playfair">Digital Steganography & Covert Channels</h1>
      <SteganographyWorkbench />
    </div>
  );
}
