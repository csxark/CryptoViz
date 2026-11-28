import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import CipherSandboxClient from './CipherSandboxClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/cipher-sandbox/',
  title: 'Build Your Own Cipher Sandbox — SPN Designer | CryptoViz',
  description:
    'Chain substitution and permutation rounds in an interactive SPN sandbox, verify invertibility, and measure confusion, diffusion, and avalanche metrics in real time.',
});

export default function CipherSandboxPage() {
  return <CipherSandboxClient />;
}
