import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import ResourcesSboxClient from './ResourcesSboxClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/resources/sbox/',
  canonicalPath: '/sbox/',
  title: 'S-Box Explorer — AES & DES Substitution Boxes | CryptoViz',
  description:
    'Interactive AES Rijndael and DES S-box confusion visualizer demonstrating nonlinear byte substitution and lookup tables.',
});

export default function ResourcesSBoxPage() {
  return <ResourcesSboxClient />;
}
