import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import CipherLoaderClient from './CipherLoaderClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/cipher-loader/',
  title: 'Dynamic Cipher Loader & Custom Sandbox | CryptoViz',
  description:
    'Runtime extension workspace for instantiating custom S-Box substitution ciphers, affine keys, and Feistel rounds.',
  noIndex: true,
});

export default function CipherLoaderPage() {
  return <CipherLoaderClient />;
}
