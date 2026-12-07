import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import AttacksClient from './AttacksClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/',
  title: 'Interactive Cryptographic Attack Simulators | CryptoViz',
  description:
    'Explore simulations of nonce reuse, padding oracles, length extension, timing, and other cryptographic attacks. Learn their failure modes and defenses.',
});

export default function AttacksPage() {
  return <AttacksClient />;
}
