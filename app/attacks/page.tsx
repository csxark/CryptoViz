import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import AttacksClient from './AttacksClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/',
  title: 'Interactive Cryptographic Attack Simulators | CryptoViz',
  description:
    'Safely explore real-world cryptographic vulnerabilities: AES-GCM nonce reuse, ECDSA nonce recovery, CBC padding oracle, length extension, Bleichenbacher, and timing attacks.',
});

export default function AttacksPage() {
  return <AttacksClient />;
}
