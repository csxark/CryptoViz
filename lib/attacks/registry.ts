export type AttackCategory =
  | 'Brute-Force'
  | 'Cryptanalysis'
  | 'Protocol'
  | 'Side-Channel';

export type AttackRiskLevel = 'Critical' | 'High' | 'Medium';

export interface AttackDemoItem {
  id: string;
  slug: string;
  title: string;
  category: AttackCategory;
  riskLevel: AttackRiskLevel;
  summary: string;
  educationalNote: string;
  tags: string[];
}

export const ATTACK_CATEGORIES: AttackCategory[] = [
  'Brute-Force',
  'Cryptanalysis',
  'Protocol',
  'Side-Channel',
];

export const ATTACK_COLLECTION: AttackDemoItem[] = [
  {
    id: 'aead-nonce-reuse',
    slug: 'aead-nonce-reuse',
    title: 'AEAD Nonce-Reuse Catastrophe',
    category: 'Cryptanalysis',
    riskLevel: 'Critical',
    summary: 'Reusing one AES-GCM nonce lets an attacker solve for the GHASH key in GF(2¹²⁸) and forge a tag the real verifier accepts.',
    educationalNote: 'The "forbidden attack" (Joux): the tag pad E_K(J0) depends only on the nonce, so two messages under one nonce cancel it, leaving ΔT = ΔC·H² — a unique GF(2¹²⁸) square root recovers H, then any message can be forged. Never reuse a GCM nonce; AES-GCM-SIV (RFC 8452) survives reuse.',
    tags: ['AES-GCM', 'GHASH', 'GF(2¹²⁸)', 'Nonce Reuse', 'Forgery', 'AEAD'],
  },
  {
    id: 'signature-nonce-reuse',
    slug: 'signature-nonce-reuse',
    title: 'Signature Nonce-Reuse & Malleability',
    category: 'Cryptanalysis',
    riskLevel: 'Critical',
    summary: 'Recovering an ECDSA private key from two secp256k1 signatures that reused the same nonce, plus signature malleability.',
    educationalNote: 'The real bug behind the Sony PS3 signing-key leak in 2010 — reusing k makes r repeat, letting anyone solve for the private key. Fixed by deterministic nonces (RFC 6979) or a CSPRNG.',
    tags: ['ECDSA', 'secp256k1', 'Nonce Reuse', 'Malleability', 'Key Recovery'],
  },
  {
    id: 'automated-cryptanalysis',
    slug: 'automated-cryptanalysis',
    title: 'Automated Cryptanalysis Solver',
    category: 'Cryptanalysis',
    riskLevel: 'High',
    summary: 'Heuristic optimization and quadgram language models automatically breaking monoalphabetic substitution ciphers.',
    educationalNote: 'Demonstrates how statistical patterns in natural languages allow computers to break large cryptographic key spaces in seconds without knowing the key.',
    tags: ['Hill-Climbing', 'Quadgrams', 'Heuristics', 'Substitution'],
  },
  {
    id: 'brute-force',
    slug: 'brute-force',
    title: 'Brute-Force Key Search',
    category: 'Brute-Force',
    riskLevel: 'Critical',
    summary: 'Systematically testing all possible key combinations until the correct key is found.',
    educationalNote: 'Increasing key sizes (e.g. from 56-bit DES to 256-bit AES) exponentially increases search complexity beyond the computational capability of classical computers.',
    tags: ['Key Search', 'Exhaustive', 'Entropy'],
  },
  {
    id: 'dictionary',
    slug: 'dictionary',
    title: 'Dictionary & Rainbow Table Attack',
    category: 'Brute-Force',
    riskLevel: 'High',
    summary: 'Testing common passwords and pre-computed hash lookup tables against credential hashes.',
    educationalNote: 'Defended using salted password hashes (PBKDF2, Argon2, bcrypt) which invalidate pre-computed lookup tables.',
    tags: ['Passwords', 'Precomputed', 'Salt'],
  },
  {
    id: 'ecb-leakage',
    slug: 'ecb-leakage',
    title: 'ECB Pattern Leakage Attack',
    category: 'Cryptanalysis',
    riskLevel: 'High',
    summary: 'Exploiting deterministic block encryption to reveal plaintext visual structures.',
    educationalNote: 'Electronic Codebook (ECB) mode encrypts identical plaintext blocks to identical ciphertext blocks. Always use randomized IV modes like CBC or GCM.',
    tags: ['Block Cipher', 'Determinism', 'ECB vs CBC'],
  },
  {
    id: 'replay-attack',
    slug: 'replay-attack',
    title: 'Replay & Packet Transmission Attack',
    category: 'Protocol',
    riskLevel: 'Critical',
    summary: 'Intercepting and re-sending valid authenticated messages to duplicate transactions.',
    educationalNote: 'Mitigated by appending unique nonces, monotonic sequence numbers, or timestamp expiration windows to signed payload streams.',
    tags: ['Network', 'Nonce', 'Timestamps'],
  },
  {
    id: 'timing',
    slug: 'timing',
    title: 'Timing Side-Channel Attack',
    category: 'Side-Channel',
    riskLevel: 'High',
    summary: 'Measuring microsecond execution delays during string comparisons to deduce secret keys.',
    educationalNote: 'Requires constant-time comparison implementations (`crypto.timingSafeEqual`) to prevent leaking key bytes byte-by-byte.',
    tags: ['Side-Channel', 'Execution Delay', 'Constant-Time'],
  },
  {
    id: 'side-channel-waveform',
    slug: 'side-channel-waveform',
    title: 'Power & Cache Side-Channel Analyzer',
    category: 'Side-Channel',
    riskLevel: 'High',
    summary: 'Interactive RSA SPA waveform, AES DPA correlation, and Flush+Reload cache-line heatmap simulations.',
    educationalNote: 'Shows how secret-dependent power and memory-access patterns can leak information, and why constant-time, cache-oblivious, and hardware-accelerated implementations matter.',
    tags: ['SPA', 'DPA', 'Flush+Reload', 'Cache'],
  },
  {
    id: 'dh-mitm',
    slug: 'dh-mitm',
    title: 'Diffie-Hellman Man-in-the-Middle Attack',
    category: 'Protocol',
    riskLevel: 'Critical',
    summary: 'Eve intercepts and substitutes public keys in unauthenticated Diffie-Hellman, establishing dual shared secrets with Alice and Bob.',
    educationalNote: 'Mitigated by authenticating public keys via digital signatures (Station-to-Station), PKI, or certificates so substitution attempts are detected.',
    tags: ['Diffie-Hellman', 'Key Exchange', 'Key Substitution'],
  },
  {
    id: 'bellcore-crt',
    slug: 'bellcore-crt',
    title: 'RSA-CRT Bellcore Fault Attack',
    category: 'Cryptanalysis',
    riskLevel: 'Critical',
    summary: 'Exploiting hardware transient bit-flips during Chinese Remainder Theorem sub-ring calculations to instantly factor RSA modulus n via Euclidean GCD.',
    educationalNote: 'Demonstrates why production crypto implementations require fault detection checks or randomized RSA blinding to prevent hardware fault injection attacks.',
    tags: ['RSA', 'CRT', 'Fault Injection', 'GCD'],
  },
  {
    id: 'birthday-attack',
    slug: 'birthday-attack',
    title: 'Birthday Paradox & Hash Collision Attack',
    category: 'Cryptanalysis',
    riskLevel: 'High',
    summary: 'Interactive exploration of the birthday paradox demonstrating collision probability growth and testing collision resistance of various hash sizes.',
    educationalNote: 'For an n-bit hash, expect collisions after ~2^(n/2) messages, not 2^n. This underlies birthday attacks on MD5, SHA-1, and smaller hash functions.',
    tags: ['Birthday Paradox', 'Hash Collision', 'Probability', 'MD5', 'SHA-1'],
  },
  {
    id: 'differential-cryptanalysis',
    slug: 'differential-cryptanalysis',
    title: 'Differential Cryptanalysis Demo',
    category: 'Cryptanalysis',
    riskLevel: 'High',
    summary: 'Interactive visualization of differential characteristics in block ciphers showing how input bit differences propagate through encryption rounds.',
    educationalNote: 'Demonstrates how tracking ΔX → ΔY bit patterns through S-boxes can reveal key bits, requiring careful S-box design and mixing functions.',
    tags: ['Block Cipher', 'S-Box', 'Differential', 'DES', 'Characteristics'],
  },
  {
    id: 'entropy-calculator',
    slug: 'entropy-calculator',
    title: 'Shannon Entropy & NIST Randomness Estimator',
    category: 'Cryptanalysis',
    riskLevel: 'Medium',
    summary: 'Calculate Shannon entropy and NIST statistical tests on byte sequences to quantify randomness quality and detect weak entropy sources.',
    educationalNote: 'True entropy should approach 8 bits per byte. Tests like frequency monobit, poker, and runs detect patterns that indicate poor RNG implementations.',
    tags: ['Entropy', 'Randomness', 'NIST', 'Shannon', 'Statistical'],
  },
  {
    id: 'frequency-analysis',
    slug: 'frequency-analysis',
    title: 'Frequency Analysis & Cryptanalysis',
    category: 'Cryptanalysis',
    riskLevel: 'Medium',
    summary: 'Interactive cipher text frequency analysis tool revealing plaintext structure through character and n-gram statistical patterns.',
    educationalNote: 'Demonstrates why simple substitution ciphers are broken — natural language letter frequencies (E, T, A) survive encryption and leak plaintext structure.',
    tags: ['Substitution', 'Frequency', 'Language Model', 'Classical', 'Statistics'],
  },
  {
    id: 'length-extension',
    slug: 'length-extension',
    title: 'Length Extension Attack on MAC & Hash Functions',
    category: 'Cryptanalysis',
    riskLevel: 'High',
    summary: 'Demonstrating how hash functions using Merkle-Damgård construction are vulnerable to appending forged data without knowing the secret key.',
    educationalNote: 'MD5, SHA-1, SHA-2 all vulnerable; HMAC and SHA-3 sponge construction mitigate this. Requires understanding hash state and padding schemes.',
    tags: ['MAC', 'Hash', 'Merkle-Damgård', 'HMAC', 'Forgery'],
  },
  {
    id: 'linear-cryptanalysis',
    slug: 'linear-cryptanalysis',
    title: 'Linear Cryptanalysis Demo',
    category: 'Cryptanalysis',
    riskLevel: 'High',
    summary: 'Interactive visualization showing how linear approximations of S-boxes create statistical biases that can recover key bits from ciphertexts.',
    educationalNote: 'More practical than differential analysis; exploits linear bias in S-box output, requiring careful S-box construction to minimize linear approximation probability.',
    tags: ['Block Cipher', 'S-Box', 'Linear', 'DES', 'Bias'],
  },
  {
    id: 'meet-in-the-middle',
    slug: 'meet-in-the-middle',
    title: 'Meet-in-the-Middle Time-Space Attack',
    category: 'Brute-Force',
    riskLevel: 'High',
    summary: 'Trading computational time for memory by precomputing intermediate values, reducing key recovery time from O(2^n) to O(2^(n/2)).',
    educationalNote: 'Defeats double-encryption and cascade ciphers; demonstrates why 2DES is insecure despite 112-bit key length. Requires ~2^56 storage for DES.',
    tags: ['Double Encryption', 'Key Search', 'Time-Space Tradeoff', 'Memory', 'DES'],
  },
  {
    id: 'padding-oracle',
    slug: 'padding-oracle',
    title: 'Padding Oracle Attack on CBC Mode',
    category: 'Cryptanalysis',
    riskLevel: 'Critical',
    summary: 'Exploiting server responses to invalid padding to decrypt AES-CBC ciphertexts byte-by-byte without knowing the encryption key.',
    educationalNote: 'Real-world attack (CVE-2010-5330, ASP.NET). Uses XOR with known plaintext feedback to craft oracle queries, decrypting entire messages.',
    tags: ['AES-CBC', 'Padding', 'Oracle', 'XOR', 'CPA'],
  },
  {
    id: 'rsa',
    slug: 'rsa',
    title: 'RSA Attack Playground',
    category: 'Cryptanalysis',
    riskLevel: 'Critical',
    summary: 'Interactive demonstrations of RSA vulnerabilities: small public exponent, common factor, small message, and faulty CRT implementations.',
    educationalNote: 'Tests real RSA parameter choices showing why e=65537 with proper padding (OAEP) and fault detection are essential for secure RSA.',
    tags: ['RSA', 'Modulus', 'Public Exponent', 'Padding', 'Attacks'],
  },
  {
    id: 'side-channel',
    slug: 'side-channel',
    title: 'Side-Channel Attack Playground',
    category: 'Side-Channel',
    riskLevel: 'High',
    summary: 'Interactive simulations of power analysis (SPA/DPA), cache attacks (Flush+Reload), and electromagnetic side-channel attacks on cryptographic implementations.',
    educationalNote: 'Shows why constant-time, cache-oblivious, and hardware-accelerated implementations matter. Real-world attacks on OpenSSL, GnuPG, and others.',
    tags: ['Power', 'Cache', 'Flush+Reload', 'DPA', 'Implementation'],
  },
];

export function getAttackByPathname(pathname: string | null | undefined): AttackDemoItem | undefined {
  if (!pathname) return undefined;
  return ATTACK_COLLECTION.find(
    (item) =>
      pathname === `/attacks/${item.slug}` ||
      pathname === `/attacks/${item.slug}/` ||
      pathname.startsWith(`/attacks/${item.slug}/`),
  );
}

export function getAdjacentAttacks(slug: string): {
  prev: AttackDemoItem | null;
  next: AttackDemoItem | null;
} {
  const index = ATTACK_COLLECTION.findIndex((item) => item.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? ATTACK_COLLECTION[index - 1] : null,
    next: index < ATTACK_COLLECTION.length - 1 ? ATTACK_COLLECTION[index + 1] : null,
  };
}
