import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import CipherLifecycleClient from './CipherLifecycleClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/cipher-lifecycle/',
  title: 'Cryptographic Security Lifecycle & NIST Status Guide | CryptoViz',
  description:
    'Inspect NIST SP 800-57 security classifications across every algorithm in CryptoViz: recommended modern standards, legacy compatibility, and broken ciphers.',
});

export default function CipherLifecyclePage() {
  return <CipherLifecycleClient />;
}
