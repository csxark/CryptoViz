import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import SboxClient from './SboxClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/sbox/',
  title: 'S-Box Explorer — AES & DES Substitution Boxes | CryptoViz',
  description:
    'Inspect nonlinear S-box lookup tables across AES, DES, Camellia, and SM4 to understand confusion properties and resistance against differential/linear cryptanalysis.',
});

export default function SBoxPage() {
  return <SboxClient />;
}
