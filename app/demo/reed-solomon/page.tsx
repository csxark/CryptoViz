import React from 'react';
import ReedSolomonDemo from '@/components/ReedSolomonDemo';
import Navbar from '@/components/layout/Navbar';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import EducationalContent from '@/components/seo/EducationalContent';

export const metadata: Metadata = buildPageMetadata({
  path: '/demo/reed-solomon/',
  title: 'Reed-Solomon Error Correction Demo | CryptoViz',
  description: 'Explore Reed-Solomon codes with an interactive encoder, error injector, and decoder. Learn how finite fields enable reliable data recovery.',
});

export default function ReedSolomonDemoPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <ReedSolomonDemo />
      </div>
      <EducationalContent sections={[
        { heading: 'What Reed-Solomon codes do', paragraphs: ['Reed-Solomon is a family of error-correcting codes that adds redundant symbols to a block of data. A decoder can use that redundancy to detect and correct symbol errors, including corrupted or missing symbols, when the number of errors is within the code’s correction capacity.'] },
        { heading: 'Finite fields and encoding', paragraphs: ['The symbols are elements of a finite field, commonly GF(2^8) for byte-oriented codes. The encoder treats message symbols as coefficients of a polynomial, evaluates it at selected field elements, and appends the resulting parity symbols. The field arithmetic wraps according to a chosen irreducible polynomial rather than ordinary integer arithmetic.', 'To try the demo, enter a message, choose the parity-symbol count, select Encode, then inject errors and run Decode. The display lets you compare the encoded symbols, changed positions, and recovered text.'] },
        { heading: 'Decoding and correction limits', paragraphs: ['The decoder evaluates syndromes to determine whether the received word is a valid codeword. If errors are present, it derives their locations and values, then corrects them. A code with n − k parity symbols can correct up to floor((n − k) / 2) unknown symbol errors, or more erasures when their locations are already known. This demo injects errors into its encoded symbols so you can observe the encode, corrupt, and decode stages.'] },
        { heading: 'Where these codes are used', paragraphs: ['Reed-Solomon codes appear in QR codes, optical media, digital broadcasting, and storage systems, where scratches, noise, or damaged sectors can affect a burst of symbols. They provide error correction; they do not encrypt or authenticate the data.'] , links: [{ href: '/finite-field/', label: 'Explore finite-field arithmetic' }, { href: '/docs/', label: 'Browse CryptoViz documentation' }] },
        { heading: 'Common questions', paragraphs: ['Can the code correct any number of errors? No. Correction is bounded by the parity available, and too many errors can exceed the decoder’s assumptions. Are Reed-Solomon codes encryption? No; their purpose is recovery from corruption, not confidentiality.'] },
      ]} />
    </div>
  );
}
