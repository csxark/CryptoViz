import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import ScryptClient from './ScryptClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/kdf/scrypt/',
  title: 'scrypt Key Derivation Visualizer (RFC 7914) | CryptoViz',
  description:
    'Visualize how scrypt combines PBKDF2, Salsa20/8, and ROMix sequential memory-hard mixing across cost parameters N, r, and p to resist GPU/ASIC cracking.',
});

export default function ScryptPage() {
  return <ScryptClient />;
}
