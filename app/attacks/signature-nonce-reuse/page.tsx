import type { Metadata } from 'next'
import SignatureNonceReuseSimulator from '../../../components/attacks/SignatureNonceReuseSimulator'
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/signature-nonce-reuse/',
  title: 'Signature Nonce-Reuse Attack Lab | CryptoViz',
  description: 'Recover an ECDSA private key from two secp256k1 signatures that reused their nonce — the Sony PS3 / Bitcoin break — plus signature malleability, step by step.',
});

export default function SignatureNonceReusePage() {
  return (
    <div className="bg-slate-950">
      <SignatureNonceReuseSimulator />
    </div>
  )
}
