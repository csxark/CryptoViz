import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import InteroperabilityTestLabClient from './InteroperabilityTestLabClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/interoperability-test-lab/',
  title: 'Interoperability Test Lab | CryptoViz',
  description:
    'Internal standards verification workspace comparing browser outputs against official NIST and FIPS cryptographic test vectors.',
  noIndex: true,
});

export default function InteroperabilityTestLabPage() {
  return <InteroperabilityTestLabClient />;
}
