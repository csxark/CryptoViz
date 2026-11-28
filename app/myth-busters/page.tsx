import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import MythBustersClient from './MythBustersClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/myth-busters/',
  title: 'Cryptography Myth Busters — Common Misconceptions | CryptoViz',
  description:
    'Debunk widespread cryptography myths covering Base64 vs encryption, hashing vs salting, security by obscurity, and key-size misconceptions.',
});

export default function MythBustersPage() {
  return <MythBustersClient />;
}
