import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { buildCipherMetadata } from "@/lib/seo/site";
import WorkspaceLayout from "../../../components/layout/WorkspaceLayout";
import CipherLayout from "../../../components/cipher/CipherLayout";
import WorkerErrorBoundary from "../../../components/error/WorkerErrorBoundary";
import RecentCipherTracker from "../../../components/cipher/RecentCipherTracker";
import LearningProgressionFooter from "../../../components/learning/LearningProgressionFooter";
import EducationalContent, { type EducationalSection } from "../../../components/seo/EducationalContent";
import BreadcrumbJsonLd from "../../../components/seo/BreadcrumbJsonLd";
import { CIPHER_REGISTRY, type CipherDefinition } from "../../../lib/cipher/registry";

const SECURITY_STATUS_NOTE: Record<CipherDefinition['securityStatus'], string> = {
  recommended: 'Current cryptographic standards recommend this algorithm when configured with modern key sizes, modes, and randomness.',
  secure: 'This construction is considered secure under standard assumptions when paired with correct parameter selection and implementation.',
  experimental: 'Treat this primitive as experimental or educational; verify standardization status before considering production deployment.',
  legacy: 'Legacy algorithms remain important for interoperability and historical study, though newer standards are generally preferred for new systems.',
  deprecated: 'Deprecated algorithms are no longer recommended for protecting new data due to known weaknesses or insufficient security margins.',
  broken: 'This algorithm is cryptographically broken and must not be used for real confidentiality, integrity, or authentication; study it to understand past weaknesses.',
};

const CATEGORY_HUB_LINK: Record<CipherDefinition['category'], { href: string; label: string }> = {
  classical: { href: '/learning-paths/classical-ciphers/', label: 'Follow the Classical Ciphers learning path' },
  symmetric: { href: '/modes/', label: 'Compare symmetric block cipher modes' },
  hash: { href: '/avalanche/', label: 'Test hash avalanche behavior interactively' },
  asymmetric: { href: '/modular-arithmetic/', label: 'Review modular arithmetic fundamentals' },
};

function buildCipherEducationalSections(cipher: CipherDefinition): EducationalSection[] {
  const byId = new Map(CIPHER_REGISTRY.map((entry) => [entry.id, entry]));
  const relatedLinks: { href: string; label: string }[] = [CATEGORY_HUB_LINK[cipher.category]];

  for (const id of cipher.prerequisites ?? []) {
    const match = byId.get(id);
    if (match) relatedLinks.push({ href: `/visualizer/${match.id}/`, label: `Prerequisite: ${match.name}` });
  }
  for (const id of cipher.recommendedNext ?? []) {
    const match = byId.get(id);
    if (match && !relatedLinks.some((l) => l.href === `/visualizer/${match.id}/`)) {
      relatedLinks.push({ href: `/visualizer/${match.id}/`, label: `Next step: ${match.name}` });
    }
  }
  relatedLinks.push(
    { href: `/compare/?left=${encodeURIComponent(cipher.id)}`, label: `Compare ${cipher.name} with another algorithm` },
    { href: `/benchmark/?algorithms=${encodeURIComponent(cipher.id)}`, label: `Benchmark ${cipher.name} in your browser` },
  );

  const detailBullets: string[] = [
    `Category: ${cipher.category}.`,
    `Security status: ${cipher.securityStatus}.`,
  ];
  if (cipher.keySize) {
    detailBullets.push(`Typical key size: ${cipher.keySize}.`);
  }
  if (cipher.supportedOperations?.length) {
    detailBullets.push(`Supported operations: ${cipher.supportedOperations.join(', ')}.`);
  }

  const sections: EducationalSection[] = [
    {
      heading: `About ${cipher.name}`,
      paragraphs: [cipher.description, SECURITY_STATUS_NOTE[cipher.securityStatus]],
      bullets: detailBullets,
    },
  ];

  if (cipher.practicalUseCases?.length) {
    sections.push({
      heading: `Where ${cipher.name} applies in practice`,
      paragraphs: [
        `Use the interactive ${cipher.name} controls above to modify inputs, inspect step-by-step transformations, and connect its mathematical structure to real cryptographic roles.`,
      ],
      bullets: cipher.practicalUseCases,
      links: relatedLinks.slice(0, 6),
    });
  } else {
    sections.push({
      heading: `Explore related algorithms and tools after ${cipher.name}`,
      paragraphs: [
        `Run ${cipher.name} step by step above, then continue with related primitives, comparisons, or browser benchmarks to see how it fits into broader cryptography.`,
      ],
      links: relatedLinks.slice(0, 6),
    });
  }

  return sections;
}

const GcmTamperDemo = dynamic(
  () => import("../../../components/cipher/GcmTamperDemo"),
);
const FrodoKemVisualizer = dynamic(
  () => import("../../../components/cipher/FrodoKemVisualizer"),
);

// Generate static routes for all ciphers for 'output: export' static build
export async function generateStaticParams() {
  return CIPHER_REGISTRY.map((cipher) => ({
    cipher: cipher.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cipher: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const cipher = CIPHER_REGISTRY.find(
    (item) => item.id === resolvedParams.cipher,
  );

  if (!cipher) {
    return {
      title: "Cipher Not Found | CryptoViz",
      robots: { index: false, follow: false },
    };
  }

  return buildCipherMetadata(cipher);
}

// Next.js dynamic routing expects params to be a Promise in Next 15+
export default async function VisualizerPage({
  params,
}: {
  params: Promise<{ cipher: string }>;
}) {
  const resolvedParams = await params;
  const cipher = CIPHER_REGISTRY.find(
    (item) => item.id === resolvedParams.cipher,
  );

  if (!cipher) {
    notFound();
  }

  return (
    <>
      <RecentCipherTracker cipherId={cipher.id} />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Visualizers', path: '/visualizer/' },
          { name: cipher.name, path: `/visualizer/${cipher.id}/` },
        ]}
      />

      <WorkspaceLayout activeCipherId={cipher.id}>
          <div className="min-w-0 flex-1 bg-white dark:bg-zinc-900/10">

            <WorkerErrorBoundary>
              <CipherLayout cipher={cipher} />
            </WorkerErrorBoundary>

            {cipher.id === "aes-gcm" && (
              <div className="mx-auto max-w-5xl px-4 pb-8 md:px-6 lg:px-8">
                <GcmTamperDemo />
              </div>
            )}

            {cipher.id === "frodokem" && (
              <div className="mx-auto max-w-5xl px-4 pb-8 md:px-6 lg:px-8">
                <FrodoKemVisualizer />
              </div>
            )}

            {/* Learning progression — appears at the bottom of every visualizer */}
            <div className="mx-auto max-w-5xl px-4 pb-12 md:px-6 lg:px-8">
              <LearningProgressionFooter
                cipherId={cipher.id}
                context="visualizer"
              />
            </div>
          
          </div>
      </WorkspaceLayout>
      {cipher.id === "aes" && (
        <EducationalContent sections={[
          { heading: 'AES block cipher fundamentals', paragraphs: ['The Advanced Encryption Standard (AES) is a symmetric block cipher standardized by NIST in FIPS 197. It transforms 128-bit blocks with 128-, 192-, or 256-bit keys; the key size determines 10, 12, or 14 rounds. AES is a block cipher, so applications also need a mode of operation and correct key and nonce handling.'] },
          { heading: 'Inside an AES round', paragraphs: ['AES arranges the block as a 4-by-4 byte state. Each full round applies SubBytes, ShiftRows, MixColumns, and AddRoundKey; the final round omits MixColumns. The initial AddRoundKey and key expansion connect the round transformations to the selected key. The visualizer exposes these steps so learners can inspect state changes.'] },
          { heading: 'AES modes and safe use', paragraphs: ['A raw block cipher does not by itself encrypt arbitrary-length messages safely. Modes define how blocks are processed; authenticated encryption modes also provide integrity when used correctly. ECB reveals repeated-block patterns, and nonce reuse can break security in modes that require unique nonces. This CryptoViz page is an educational demonstration, not a place to protect production secrets.'], links: [{ href: '/modes/', label: 'Compare AES modes of operation' }, { href: '/sbox/', label: 'Inspect AES substitution tables' }, { href: '/finite-field/', label: 'Explore AES finite-field arithmetic' }, { href: 'https://csrc.nist.gov/pubs/fips/197/final', label: 'Read the NIST AES standard' }] },
        ]} />
      )}
      {cipher.id === "rsa" && (
        <EducationalContent sections={[
          { heading: 'Public and private keys', paragraphs: ['RSA is an asymmetric cryptosystem built from modular arithmetic. A public key contains a modulus n and exponent e; the private key contains secret information that enables the inverse operation. Key generation chooses primes p and q, forms n = pq, and selects exponents that satisfy the required modular inverse relationship.'] },
          { heading: 'A small worked example', paragraphs: ['For illustration only, choose p = 5 and q = 11, giving n = 55 and φ(n) = 40. With e = 3, d = 27 satisfies ed ≡ 1 (mod 40). A small message representative m = 7 encrypts as c = 7³ mod 55 = 13 and decrypts as 13²⁷ mod 55 = 7. These tiny parameters are trivially insecure and are used only to show the arithmetic.'] },
          { heading: 'Padding and real-world limitations', paragraphs: ['Textbook RSA is deterministic and malleable, so it must not be used directly on messages. Real systems use standardized schemes such as RSA-OAEP for encryption or RSA-PSS for signatures, with appropriately generated keys and carefully validated parameters. RSA is not simply “encrypt with one exponent and decrypt with another”: protocol design, encoding, and side-channel resistant implementations matter.'], links: [{ href: '/modular-arithmetic/', label: 'Practice modular arithmetic' }, { href: '/visualizer/rsa-keygen/', label: 'Explore the RSA key-generation wizard' }, { href: '/attacks/rsa/', label: 'Study RSA attack demonstrations' }, { href: 'https://www.rfc-editor.org/rfc/rfc8017', label: 'Read RFC 8017: RSA Cryptography Specifications' }, { href: 'https://csrc.nist.gov/pubs/fips/186-5/final', label: 'Read NIST digital-signature guidance' }] },
        ]} />
      )}
      {cipher.id !== "aes" && cipher.id !== "rsa" && (
        <EducationalContent sections={buildCipherEducationalSections(cipher)} />
      )}
    </>
  );
}
