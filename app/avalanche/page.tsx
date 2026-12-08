import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import AvalancheClient from './AvalancheClient';
import EducationalContent from '@/components/seo/EducationalContent';

export const metadata: Metadata = buildPageMetadata({
  path: '/avalanche/',
  title: 'Avalanche Effect Visualizer | CryptoViz',
  description:
    'Flip a single input bit or key bit and watch cryptographic diffusion cascade through AES, DES, SHA-256, and classical ciphers with live bit-difference heatmaps.',
});

export default function AvalanchePage() {
  return <><AvalancheClient /><EducationalContent sections={[
    { heading: 'What the avalanche effect describes', paragraphs: ['The avalanche effect is a desired sensitivity property: changing one input bit or key bit should change many output bits in an unpredictable-looking way. For an ideal n-bit output, a single-bit change affects each output bit with probability about one half, so the expected Hamming distance is n/2.'] },
    { heading: 'Hamming distance and diffusion', paragraphs: ['Hamming distance counts positions at which two equal-length bit strings differ. Diffusion spreads the influence of input bits across output bits, helping conceal plaintext structure. A measured half of the output bits changing in one sample is an observation, not proof of security; statistical evaluation requires many controlled samples and appropriate tests.'] },
    { heading: 'How to use the visualization', paragraphs: ['Enter an input, change one bit, and compare the resulting output with the original. The visualizer shows the bit differences so you can inspect how the selected primitive responds. A weak or small educational cipher may not show ideal behavior for every pair of inputs, and a strong avalanche effect alone does not establish resistance to attacks.'] },
    { heading: 'Where it matters', paragraphs: ['Avalanche behavior is commonly discussed for cryptographic hash functions and block ciphers. In a hash function, small message changes should produce substantially different digests. In a block cipher, changes to plaintext or key bits should propagate through the rounds.'], links: [{ href: '/visualizer/sha256-compression/', label: 'Inspect SHA-256 compression' }, { href: '/visualizer/aes-key-expansion/', label: 'Explore AES key expansion' }, { href: '/cryptanalysis/sbox/', label: 'Study S-box differential and linear properties' }] },
    { heading: 'Common questions', paragraphs: ['Does every one-bit change flip exactly half the output bits? No; half is the expectation under an idealized model, and individual samples vary. Does a heatmap prove a cipher is secure? No. It is an educational diagnostic for diffusion, not a substitute for cryptanalysis or standards-based validation.'] },
  ]} /></>;
}
