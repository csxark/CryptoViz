import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import AvalancheClient from './AvalancheClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/avalanche/',
  title: 'Avalanche Effect Visualizer — Bit Diffusion Lab | CryptoViz',
  description:
    'Flip a single input bit or key bit and watch cryptographic diffusion cascade through AES, DES, SHA-256, and classical ciphers with live bit-difference heatmaps.',
});

export default function AvalanchePage() {
  return <AvalancheClient />;
}
