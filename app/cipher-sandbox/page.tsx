import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import CipherSandboxClient from './CipherSandboxClient';
import EducationalContent from '@/components/seo/EducationalContent';

export const metadata: Metadata = buildPageMetadata({
  path: '/cipher-sandbox/',
  title: 'Build a Cipher: Interactive SPN Sandbox | CryptoViz',
  description:
    'Build an educational substitution-permutation network from interactive layers. Inspect rounds, test invertibility, and observe confusion and diffusion.',
});

export default function CipherSandboxPage() {
  return <><CipherSandboxClient /><EducationalContent sections={[
    { heading: 'Experiment with cipher building blocks', paragraphs: ['The sandbox lets you assemble substitution and permutation layers into a small substitution-permutation network. Inspect how the chosen transformations change a state across rounds, and use the available checks to explore invertibility and diffusion. These constructions are for learning how cipher components fit together; custom designs have not been analyzed as secure cryptography.'] },
    { heading: 'Encryption is different from encoding', paragraphs: ['Encoding such as Base64 or hexadecimal changes how bytes are represented and is reversible without a secret. Encryption uses a key to protect confidentiality, and secure modern designs also need integrity protection and correct protocol handling. Classical ciphers and custom sandbox networks are demonstrations, not production encryption tools.'] },
    { heading: 'Use modern cryptography for real data', paragraphs: ['Do not enter secrets that need protection into an educational demo. For application security, rely on a vetted cryptographic library and a standard authenticated-encryption construction with correctly managed keys and nonces.'], links: [{ href: '/encoding/', label: 'Compare data encoding formats' }, { href: '/visualizer/aes/', label: 'Study AES round transformations' }, { href: '/modes/', label: 'Learn how block-cipher modes work' }, { href: '/learning-paths/', label: 'Start a cryptography learning path' }] },
    { heading: 'Common questions', paragraphs: ['Can this sandbox safely encrypt a file or password? No; its purpose is to make cipher design concepts visible, and custom constructions are not reviewed for real-world security. Does a reversible transformation automatically count as encryption? No; without a secret key and a security design, it may only be encoding or obfuscation.'] },
  ]} /></>;
}
