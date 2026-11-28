import CaseStudiesHub from '../../components/case-studies/CaseStudiesHub'
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/case-studies/',
  title: 'Cryptographic Case Studies | CryptoViz',
  description: 'Deep-dive technical breakdowns of real-world cryptographic failures, Enigma, Heartbleed, WannaCry, Debian OpenSSL, DigiNotar, Sony PS3, and SHA-1 collisions.',
});

export default function CaseStudiesPage() {
  return <CaseStudiesHub />
}
