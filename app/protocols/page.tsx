import Navbar from '@/components/layout/Navbar'
import ProtocolExplorer from '@/components/protocols/ProtocolExplorer'
import Footer from '@/components/layout/footer'
import EducationalContent from '@/components/seo/EducationalContent'
import BreadcrumbJsonLd from '@/components/seo/BreadcrumbJsonLd'
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/protocols/',
  title: 'Interactive Protocol Explorer | CryptoViz',
  description: 'Explore how modern cryptographic protocols—TLS 1.3, SSH, Signal, WebAuthn, and OpenPGP—combine encryption, hashing, and key exchange step by step.',
});

export default function ProtocolsPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300 flex flex-col">
      <Navbar />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Protocol Explorer', path: '/protocols/' },
        ]}
      />
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 flex-1">
        <header className="mb-10 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-600 dark:text-teal-400">
            Real-world usage
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl text-zinc-900 dark:text-white">
            Protocol Explorer
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            Algorithms like AES and RSA rarely operate alone. They are combined into robust protocols to secure the internet. Explore how the most common protocols work step by step.
          </p>
        </header>

        <ProtocolExplorer />

        <EducationalContent
          sections={[
            {
              heading: 'How cryptographic protocols combine primitives',
              paragraphs: [
                'Individual primitives solve narrow problems: AES encrypts fixed-size blocks, SHA-256 compresses data into digests, and X25519 establishes a shared secret. Real-world protocols compose key exchange, authenticated encryption (AEAD), digital signatures, certificates, and key derivation functions (HKDF) into complete security guarantees such as confidentiality, integrity, authentication, and forward secrecy.',
              ],
            },
            {
              heading: 'Core protocol security properties and trade-offs',
              paragraphs: [
                'Modern protocol design emphasizes ephemeral Diffie-Hellman key exchange for forward secrecy, strict domain separation in key schedules, downgrade protection, and minimal round trips. Even strong primitives fail if a protocol mismanages nonces, skips certificate verification, or leaks padding errors.',
              ],
              bullets: [
                'TLS 1.3 (RFC 8446) uses ephemeral key exchange and HKDF to derive separate handshake and traffic keys.',
                'Signal combines X3DH pre-key agreement with the Double Ratchet for forward secrecy and post-compromise recovery.',
                'WebAuthn / FIDO2 binds asymmetric P-256 credentials to the origin to defeat credential phishing.',
                'SRP-6a authenticates users from a password verifier without transmitting the plaintext password over the wire.',
              ],
              links: [
                { href: '/visualizer/tls13-handshake/', label: 'Step through the TLS 1.3 handshake visualizer' },
                { href: '/docs/tls13-handshake/', label: 'Read the TLS 1.3 handshake technical guide' },
                { href: '/signal-lab/', label: 'Explore the Signal Double Ratchet lab' },
                { href: '/protocols/webauthn/', label: 'Try the WebAuthn / FIDO2 playground' },
                { href: '/protocols/zero-knowledge/', label: 'Experiment with zero-knowledge proofs' },
                { href: '/srp-lab/', label: 'Walk through the SRP-6a password handshake' },
              ],
            },
          ]}
        />
      </div>
      
      <Footer />
    </div>
  )
}
