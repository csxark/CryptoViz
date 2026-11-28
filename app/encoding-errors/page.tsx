import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import EncodingErrorsClient from './EncodingErrorsClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/encoding-errors/',
  title: 'Encoding Error & Mojibake Playground | CryptoViz',
  description:
    'Explore how UTF-8 decoders, Base64 padding parsers, and byte-truncation boundaries react to malformed byte sequences and character-set mismatches.',
});

export default function EncodingErrorPage() {
  return <EncodingErrorsClient />;
}
