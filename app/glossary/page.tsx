import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import GlossaryClient from './GlossaryClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/glossary/',
  title: 'Cryptography Glossary Explorer | CryptoViz',
  description:
    'Searchable glossary of cryptography terms, mathematical foundations, block cipher modes, hashing primitives, signatures, and protocol security definitions.',
});

export default function GlossaryPage() {
  return <GlossaryClient />;
}
