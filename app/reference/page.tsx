import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import ReferenceClient from './ReferenceClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/reference/',
  title: 'Cryptography Reference Hub & Global Search | CryptoViz',
  description:
    'Navigate CryptoViz documentation, glossary terms, RFC standards library, compatibility matrices, and curated cryptography research references in one place.',
});

export default function ReferencePage() {
  return <ReferenceClient />;
}
