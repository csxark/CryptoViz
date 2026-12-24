import type { Metadata } from 'next'
import AeadNonceReuseSimulator from '../../../components/attacks/AeadNonceReuseSimulator'
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/aead-nonce-reuse/',
  title: "AEAD Nonce-Reuse Catastrophe Simulation | CryptoViz",
  description: "Interactive simulation of the AES-GCM nonce-reuse vulnerability. Learn how GHASH key recovery enables arbitrary ciphertext and authentication tag forgery.",
});

export default function AeadNonceReusePage() {
  return (
    <div className="bg-slate-950">
      <AeadNonceReuseSimulator />
    </div>
  )
}
