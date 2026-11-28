import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import FiniteFieldClient from './FiniteFieldClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/finite-field/',
  title: 'Finite Field GF(2^8) Galois Arithmetic Visualizer | CryptoViz',
  description:
    'Visualize Galois Field GF(2^8) polynomial addition, multiplication, and modular reduction over AES irreducible polynomial 0x11B used in SubBytes and MixColumns.',
});

export default function FiniteFieldPage() {
  return <FiniteFieldClient />;
}
