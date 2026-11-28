import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import ModularArithmeticClient from './ModularArithmeticClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/modular-arithmetic/',
  title: 'Modular Arithmetic & Primality Testing Playground | CryptoViz',
  description:
    'Practice modular addition, multiplication, fast modular exponentiation, Extended Euclidean inverses, and probabilistic primality testing used in RSA and Diffie-Hellman.',
});

export default function ModularArithmeticPage() {
  return <ModularArithmeticClient />;
}
