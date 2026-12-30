import Link from 'next/link';

interface VisualizerLink {
  href: string;
  label: string;
}

interface LearningGoalCategory {
  id: string;
  title: string;
  description: string;
  links: VisualizerLink[];
}

const LEARNING_GOAL_CATEGORIES: LearningGoalCategory[] = [
  {
    id: 'classical-ciphers',
    title: 'Classical ciphers',
    description:
      'Explore foundational substitution and transposition ciphers using letter shifts, repeating keywords, polygraphic grids, and encryption/decryption round trips.',
    links: [
      { href: '/visualizer/caesar/', label: 'Caesar Cipher visualizer' },
      { href: '/visualizer/vigenere/', label: 'Vigenère Cipher visualizer' },
      { href: '/visualizer/playfair/', label: 'Playfair Cipher visualizer' },
      { href: '/visualizer/railfence/', label: 'Rail Fence Cipher visualizer' },
      { href: '/visualizer/rot13/', label: 'ROT13 visualizer' },
      { href: '/visualizer/atbash/', label: 'Atbash Cipher visualizer' },
    ],
  },
  {
    id: 'symmetric-encryption',
    title: 'Symmetric encryption',
    description:
      'Inspect shared-key block and stream ciphers, key expansion schedules, AES round transformations, authenticated encryption (AEAD), and block-cipher modes.',
    links: [
      { href: '/visualizer/aes/', label: 'AES encryption visualizer' },
      { href: '/visualizer/aes-key-expansion/', label: 'AES Key Expansion visualizer' },
      { href: '/visualizer/aes-gcm/', label: 'AES-GCM (AEAD) visualizer' },
      { href: '/visualizer/chacha20-poly1305/', label: 'ChaCha20-Poly1305 visualizer' },
      { href: '/visualizer/des/', label: 'DES encryption visualizer' },
      { href: '/visualizer/des-key-schedule/', label: 'DES Key Schedule visualizer' },
      { href: '/visualizer/ecb-pattern/', label: 'ECB Mode Pattern Leakage visualizer' },
      { href: '/modes/', label: 'Block cipher modes lab' },
    ],
  },
  {
    id: 'public-key-cryptography',
    title: 'Public-key cryptography',
    description:
      'Study asymmetric encryption, RSA key generation, Diffie-Hellman and X25519 key exchange, elliptic-curve digital signatures, and post-quantum primitives.',
    links: [
      { href: '/visualizer/rsa/', label: 'RSA-2048 visualizer' },
      { href: '/visualizer/rsa-keygen/', label: 'RSA Key Generation visualizer' },
      { href: '/visualizer/dh/', label: 'Diffie-Hellman key exchange visualizer' },
      { href: '/visualizer/x25519/', label: 'X25519 key exchange visualizer' },
      { href: '/visualizer/ecc/', label: 'ECC (ECDSA P-256) visualizer' },
      { href: '/visualizer/ed25519/', label: 'Ed25519 signature visualizer' },
      { href: '/visualizer/ml-kem/', label: 'ML-KEM-768 post-quantum visualizer' },
      { href: '/visualizer/ml-dsa/', label: 'ML-DSA-65 signature visualizer' },
      { href: '/visualizer/slh-dsa/', label: 'SLH-DSA (SPHINCS+) signature visualizer' },
    ],
  },
  {
    id: 'hashes-and-integrity',
    title: 'Hashes and integrity',
    description:
      'Follow one-way digest computation, compression rounds, HMAC authentication, memory-hard password hashing, avalanche sensitivity, collisions, and Merkle proofs.',
    links: [
      { href: '/visualizer/sha256/', label: 'SHA-256 hash visualizer' },
      { href: '/visualizer/sha256-compression/', label: 'SHA-256 Compression Function visualizer' },
      { href: '/visualizer/sha3/', label: 'SHA3-256 hash visualizer' },
      { href: '/visualizer/hmac/', label: 'HMAC-SHA256 visualizer' },
      { href: '/visualizer/siphash/', label: 'SipHash PRF & MAC visualizer' },
      { href: '/visualizer/crc32/', label: 'CRC32 checksum visualizer' },
      { href: '/visualizer/blake3/', label: 'BLAKE3 hash visualizer' },
      { href: '/visualizer/argon2id/', label: 'Argon2id KDF visualizer' },
      { href: '/visualizer/hash-collision/', label: 'Hash Collision Birthday Attack visualizer' },
      { href: '/visualizer/merkle-proof/', label: 'Merkle Tree Proof visualizer' },
      { href: '/visualizer/avalanche-effect/', label: 'Avalanche Effect visualizer' },
    ],
  },
  {
    id: 'protocols',
    title: 'Protocols',
    description:
      'Trace how encryption, key agreement, certificates, and authentication combine in end-to-end protocols and threshold cryptography demonstrations.',
    links: [
      { href: '/visualizer/tls13-handshake/', label: 'TLS 1.3 Handshake visualizer' },
      { href: '/protocols/', label: 'Protocol Explorer (TLS, SSH, OpenPGP)' },
      { href: '/signal-lab/', label: 'Signal Double Ratchet lab' },
      { href: '/protocols/webauthn/', label: 'WebAuthn / FIDO2 sandbox' },
      { href: '/protocols/zero-knowledge/', label: 'Zero-Knowledge Proofs sandbox' },
      { href: '/certificate-validation/', label: 'X.509 Certificate Validation visualizer' },
      { href: '/visualizer/secret-recovery/', label: 'Interactive Secret Recovery simulator' },
    ],
  },
];

const USAGE_STEPS = [
  {
    title: 'Choose an algorithm or cryptographic concept',
    description:
      'Pick a learning level in the selector above or jump straight to a classical, symmetric, public-key, hash, or protocol visualizer below.',
  },
  {
    title: 'Enter an input or modify available parameters',
    description:
      'Edit the plaintext or hexadecimal input, supply a key when required, choose Encrypt or Decrypt where supported, and adjust algorithm options such as block mode, padding, round count, or demo parameters.',
  },
  {
    title: 'Execute the demonstration',
    description:
      'Compute the result directly in your browser using Auto-Compute or the Run Computation button backed by CryptoViz’s Web Worker engine.',
  },
  {
    title: 'Inspect intermediate transformations and algorithm states',
    description:
      'Move forward and backward through the step-by-step mathematical trace, control playback speed, bookmark individual steps, or inspect round details on supported block ciphers.',
  },
  {
    title: 'Compare the output and security property',
    description:
      'Examine the generated ciphertext, decrypted text, shared secret, or hash digest to connect implementation choices—such as mode selection or weak legacy primitives—with real security outcomes.',
  },
];

const RELATED_RESOURCES = [
  {
    href: '/learning-paths/',
    linkLabel: 'Follow structured cryptography learning paths',
    description:
      'Visit Learning Paths when you want guided lessons, prerequisites, and comprehension quizzes before or after trying live tools.',
  },
  {
    href: '/compare/',
    linkLabel: 'Compare cryptographic algorithms side by side',
    description:
      'Use Algorithm Comparison when choosing between two primitives or reviewing key sizes, performance traits, and security status.',
  },
  {
    href: '/benchmark/',
    linkLabel: 'Run browser cryptography benchmarks',
    description:
      'Open Performance Benchmark to measure execution throughput and timing differences directly in your browser.',
  },
  {
    href: '/attacks/',
    linkLabel: 'Explore educational attack simulations',
    description:
      'Study Attack Simulators to see how misconfigurations like ECB block reuse, padding oracles, or weak parameters fail in practice.',
  },
  {
    href: '/protocols/',
    linkLabel: 'Inspect modern cryptographic protocols',
    description:
      'Switch to Protocol Explorer to see how individual ciphers, hashes, and key exchanges work together inside TLS, SSH, and OpenPGP.',
  },
];

/** Server-rendered crawlable directory and educational guidance for `/visualizer/`. */
export default function VisualizerDirectoryContent() {
  return (
    <div className="space-y-12 border-t border-zinc-200 pt-10 dark:border-zinc-800">
      <section aria-labelledby="learning-goals-heading" className="space-y-6">
        <div className="max-w-3xl">
          <h2
            id="learning-goals-heading"
            className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white"
          >
            Choose a visualizer by learning goal
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Jump directly into published CryptoViz demonstrations organized by cryptographic family and learning objective.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {LEARNING_GOAL_CATEGORIES.map((category) => (
            <article
              key={category.id}
              className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                {category.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {category.description}
              </p>
              <ul className="mt-4 space-y-2 border-t border-zinc-100 pt-4 text-sm dark:border-zinc-800/80">
                {category.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="font-medium text-teal-700 underline decoration-teal-500/40 underline-offset-4 transition-colors hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-teal-400 dark:hover:text-teal-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-to-use-heading" className="space-y-6">
        <div className="max-w-3xl">
          <h2
            id="how-to-use-heading"
            className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white"
          >
            How to use a cryptography visualizer
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Every algorithm workspace follows a consistent workflow so you can focus on the mathematical transformations and security trade-offs.
          </p>
        </div>

        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {USAGE_STEPS.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white dark:bg-teal-500">
                  {index + 1}
                </span>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                  {step.title}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="related-resources-heading" className="space-y-6 pb-4">
        <div className="max-w-3xl">
          <h2
            id="related-resources-heading"
            className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white"
          >
            Related learning resources
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Pair interactive algorithm traces with structured curriculum, performance measurements, protocol flows, and attack demonstrations.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {RELATED_RESOURCES.map((resource) => (
            <article
              key={resource.href}
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                <Link
                  href={resource.href}
                  className="text-teal-700 underline decoration-teal-500/40 underline-offset-4 transition-colors hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-teal-400 dark:hover:text-teal-300"
                >
                  {resource.linkLabel}
                </Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {resource.description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
