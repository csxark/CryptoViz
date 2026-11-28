import type { MetadataRoute } from 'next';
import { CIPHER_REGISTRY } from '@/lib/cipher/registry';
import { CASE_STUDIES } from '@/lib/case-studies/data';
import { LEARNING_PATHS } from '@/lib/learning-paths/data';
import { canonicalUrl } from '@/lib/seo/site';

export const dynamic = 'force-static';

interface StaticSitemapEntry {
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;
  priority: number;
}

const INDEXABLE_STATIC_ROUTES: StaticSitemapEntry[] = [
  // Core entrypoints & primary hubs
  { path: '/', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/visualizer/', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/learning-paths/', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/case-studies/', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/docs/', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/attacks/', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/protocols/', changeFrequency: 'monthly', priority: 0.85 },

  // Primary tools & interactive labs
  { path: '/compare/', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/benchmark/', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/challenge/', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/glossary/', changeFrequency: 'monthly', priority: 0.85 },
  { path: '/timeline/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/advisor/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/cipher-lifecycle/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/collections/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/matrix/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/reference/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/resources/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/pipeline/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/cipher-sandbox/', changeFrequency: 'monthly', priority: 0.8 },

  // Educational & conceptual visualizers
  { path: '/avalanche/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/merkle/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/modes/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/padding/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/rainbow-table/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/sbox/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/security-games/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/hash-collision/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/bloom-filter/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/certificate-validation/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/cipher-identifier/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/cryptanalysis/sbox/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/demo/reed-solomon/', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/drbg-visualizer/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/ecc-playground/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/emv/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/encoding/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/encoding-errors/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/encoding-toolkit/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/entropy-harvesting/', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/entropy-workbench/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/finite-field/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/fpe-playground/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/homomorphic/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/ibe-pairings/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/interview/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/key-size/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/modular-arithmetic/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/morse-code/', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/myth-busters/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/ntt-visualizer/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/openpgp/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/pqc-lattices/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/quantum-cryptanalysis/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/quantum-key-distribution/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/signal-lab/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/srp-lab/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/steganography/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/substitution-breaker/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/threshold-crypto/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visual-cryptography/', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/audit-sandbox/', changeFrequency: 'monthly', priority: 0.75 },

  // Documentation guides
  { path: '/docs/architecture/', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/docs/secret-recovery/', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/docs/standards/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/docs/tls13-handshake/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/docs/visualization-development-guide/', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/docs/worker-architecture/', changeFrequency: 'monthly', priority: 0.7 },

  // Key derivation functions
  { path: '/kdf/hkdf/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/kdf/pbkdf2/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/kdf/scrypt/', changeFrequency: 'monthly', priority: 0.75 },

  // Protocol sandboxes
  { path: '/protocols/webauthn/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/protocols/zero-knowledge/', changeFrequency: 'monthly', priority: 0.75 },

  // Resource hubs (excluding duplicate /resources/sbox/)
  { path: '/resources/post-quantum/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/resources/roadmap/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/resources/standards-rfc/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/resources/video-library/', changeFrequency: 'monthly', priority: 0.75 },

  // Attack simulators
  { path: '/attacks/aead-nonce-reuse/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/automated-cryptanalysis/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/bellcore-crt/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/birthday-attack/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/brute-force/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/dh-mitm/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/dictionary/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/differential-cryptanalysis/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/ecb-leakage/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/entropy-calculator/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/frequency-analysis/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/length-extension/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/linear-cryptanalysis/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/meet-in-the-middle/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/padding-oracle/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/replay-attack/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/rsa/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/side-channel/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/side-channel-waveform/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/signature-nonce-reuse/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/attacks/timing/', changeFrequency: 'monthly', priority: 0.75 },

  // Dedicated visualizer routes (overriding or augmenting dynamic [cipher] routes)
  { path: '/visualizer/aes-key-expansion/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/visualizer/argon2id/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/visualizer/avalanche-effect/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/crc32/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/csidh/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/des-key-schedule/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/ecb-pattern/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/frodokem/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/hash-collision/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/idea/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/merkle-proof/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/rsa-keygen/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/visualizer/secret-recovery/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/sha256-compression/', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/visualizer/siphash/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/slh-dsa/', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/visualizer/tls13-handshake/', changeFrequency: 'monthly', priority: 0.8 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();

  const addEntry = (
    routePath: string,
    changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>,
    priority: number,
  ) => {
    const url = canonicalUrl(routePath);
    if (!entries.has(url)) {
      entries.set(url, { url, changeFrequency, priority });
    }
  };

  for (const item of INDEXABLE_STATIC_ROUTES) {
    addEntry(item.path, item.changeFrequency, item.priority);
  }

  for (const cipher of CIPHER_REGISTRY) {
    addEntry(`/visualizer/${cipher.id}/`, 'monthly', 0.8);
  }

  for (const study of CASE_STUDIES) {
    addEntry(`/case-studies/${study.id}/`, 'monthly', 0.8);
  }

  for (const path of LEARNING_PATHS) {
    addEntry(`/learning-paths/${path.id}/`, 'monthly', 0.8);
    for (const lesson of path.lessons) {
      addEntry(`/learning-paths/${path.id}/${lesson.id}/`, 'monthly', 0.75);
    }
  }

  return Array.from(entries.values());
}
