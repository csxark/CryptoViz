import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import SboxClient from './SboxClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/sbox/',
  title: 'AES and DES S-Box Explorer | CryptoViz',
  description:
    'Inspect AES, DES, Camellia, and SM4 substitution tables. Explore nonlinear mappings and properties studied in differential and linear cryptanalysis.',
});

export default function SBoxPage() {
  return <SboxClient />;
}
