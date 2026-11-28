import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import EncodingClient from './EncodingClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/encoding/',
  title: 'Data Encoding Explorer — Hex, Base32, Base58 & Base64 | CryptoViz',
  description:
    'Compare hexadecimal (Base16), Base32, Base58, Base64, ASCII, and URL encoding side-by-side to understand data representation versus encryption.',
});

export default function EncodingPage() {
  return <EncodingClient />;
}
