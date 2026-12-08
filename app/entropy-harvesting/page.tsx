import type { Metadata } from 'next';
import EntropyConditioner from '@/components/entropy/EntropyConditioner';
import { buildPageMetadata } from '@/lib/seo/site';
import EducationalContent from '@/components/seo/EducationalContent';

export const metadata: Metadata = buildPageMetadata({
  path: '/entropy-harvesting/',
  title: 'Entropy Harvesting and Min-Entropy Lab | CryptoViz',
  description:
    'Interactive laboratory demonstrating physical entropy collection, min-entropy estimation, and cryptographic conditioning into uniform random bits.',
});

export default function EntropyHarvestingPage() {
  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold font-playfair">Physical Entropy Harvesting & Min-Entropy Conditioner</h1>
      <EntropyConditioner />
      <EducationalContent sections={[
        { heading: 'Entropy sources and randomness', paragraphs: ['A random bit generator combines an entropy source with a deterministic random bit generator (DRBG). Physical phenomena can contribute unpredictability, but a user interface simulation or timing-jitter sample is not a validated hardware source and should not be used to generate production secrets.'] },
        { heading: 'Min-entropy and conservative estimates', paragraphs: ['For the most likely outcome with probability p_max, min-entropy is H∞ = −log₂(p_max). It gives a conservative bound on the uncertainty in one sample when that probability model is appropriate. Shannon entropy measures average uncertainty and can be higher than min-entropy for a biased distribution.'] },
        { heading: 'Conditioning does not create entropy', paragraphs: ['A conditioning function can concentrate or reshape entropy so the output is easier to use, but it cannot increase the source’s total unpredictability. A Von Neumann corrector removes bias for ideal independent samples by mapping 01 to 0 and 10 to 1 while discarding 00 and 11; correlations and changing source behavior still require analysis.'] },
        { heading: 'Use established generator guidance', paragraphs: ['Use Start to collect simulated timing-jitter events, move the pointer in the collection region, and adjust the bias control to see how the displayed estimates respond. This is an educational model, not a certified source: production systems should obtain randomness from their operating system or a vetted cryptographic library and follow a documented entropy-source and DRBG design. NIST SP 800-90B covers entropy-source design and validation; SP 800-90A specifies deterministic random bit generator mechanisms.'] , links: [{ href: 'https://csrc.nist.gov/pubs/sp/800/90/b/final', label: 'Read NIST SP 800-90B on entropy sources' }, { href: 'https://csrc.nist.gov/pubs/sp/800/90/a/r1/final', label: 'Read NIST SP 800-90A on DRBGs' }, { href: '/entropy-workbench/', label: 'Compare Shannon and min-entropy' }, { href: '/docs/', label: 'Browse the documentation' }, { href: '/visualizer/', label: 'Explore cryptographic visualizers' }] },
        { heading: 'Common questions', paragraphs: ['Can hashing biased input make it truly random? Hashing may produce output that looks uniform, but it cannot manufacture unknown entropy. Does a measured bit count prove source quality? No; reliable estimates require a model of the source and its dependence, health, and failure behavior.'] },
      ]} />
    </div>
  );
}
