"use client";

import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import ReferencePageTemplate from "@/components/layout/ReferencePageTemplate";

import GlobalSearch from "@/components/search/GlobalSearch";
const sections = [
  {
    title: "Documentation",
    href: "/docs",
    badge: "DOCS",
    description:
      "Learn cryptographic concepts, architectures, implementation guides and educational documentation.",
    related: [
      { name: "Glossary", href: "/glossary" },
      { name: "Standards & RFCs", href: "/resources/standards-rfc" },
      { name: "Video Library", href: "/resources/video-library" },
    ],
  },
  {
    title: "Glossary",
    href: "/glossary",
    badge: "REFERENCE",
    description:
      "Explore cryptography terminology and definitions with cross-linked concepts.",
    related: [
      { name: "Documentation", href: "/docs" },
      { name: "Resources", href: "/resources" },
    ],
  },
  {
    title: "Learning Resources",
    href: "/resources",
    badge: "LIBRARY",
    description:
      "Browse books, papers, repositories, learning websites and curated resources.",
    related: [
      { name: "Standards & RFCs", href: "/resources/standards-rfc" },
      { name: "Video Library", href: "/resources/video-library" },
    ],
  },
  {
    title: "Standards & RFCs",
    href: "/resources/standards-rfc",
    badge: "STANDARDS",
    description:
      "Browse RFCs, FIPS publications and NIST cryptographic standards.",
    related: [
      { name: "Documentation", href: "/docs" },
      { name: "Resources", href: "/resources" },
    ],
  },
  {
    title: "Case Studies",
    href: "/case-studies",
    badge: "CASE STUDIES",
    description:
      "Learn from real-world cryptographic failures and security success stories.",
    related: [
      { name: "Documentation", href: "/docs" },
      { name: "Glossary", href: "/glossary" },
    ],
  },
  {
    title: "Video Library",
    href: "/resources/video-library/",
    badge: "VIDEOS",
    description:
      "Watch curated cryptography lectures, conference talks and educational videos.",
    related: [
      { name: "Resources", href: "/resources/" },
      { name: "Documentation", href: "/docs/" },
    ],
  },
];

const LAB_AND_GUIDE_GROUPS = [
  {
    title: "Cryptanalysis & Security Labs",
    links: [
      { href: "/audit-sandbox/", label: "Cryptographic Code Audit Sandbox" },
      { href: "/cipher-identifier/", label: "Cipher Identifier Tool" },
      { href: "/substitution-breaker/", label: "Substitution Cipher Breaker" },
      { href: "/security-games/", label: "IND-CPA & Security Games Simulator" },
      { href: "/interview/", label: "Cryptography Interview Prep" },
      { href: "/emv/", label: "EMV Payment Chip Cryptography Lab" },
    ],
  },
  {
    title: "Math, Encodings & Integrity Tools",
    links: [
      { href: "/bloom-filter/", label: "Bloom Filter Visualizer" },
      { href: "/demo/reed-solomon/", label: "Reed-Solomon Error Correction Demo" },
      { href: "/drbg-visualizer/", label: "HMAC-DRBG & CTR-DRBG Visualizer" },
      { href: "/ecc-playground/", label: "Elliptic Curve Arithmetic Playground" },
      { href: "/encoding-toolkit/", label: "Multi-Format Encoding Toolkit" },
      { href: "/fpe-playground/", label: "Format-Preserving Encryption (FF1) Lab" },
      { href: "/hash-collision/", label: "Birthday-Bound Hash Collision Finder" },
      { href: "/morse-code/", label: "Morse Code Encoder & Audio Visualizer" },
      { href: "/ntt-visualizer/", label: "Number Theoretic Transform (NTT) Visualizer" },
      { href: "/steganography/", label: "LSB Image Steganography Lab" },
      { href: "/visual-cryptography/", label: "Visual Cryptography (2,2) Share Lab" },
    ],
  },
  {
    title: "KDFs, Post-Quantum & Advanced Protocols",
    links: [
      { href: "/kdf/hkdf/", label: "HKDF (RFC 5869) Visualizer" },
      { href: "/kdf/pbkdf2/", label: "PBKDF2 Password KDF Visualizer" },
      { href: "/kdf/scrypt/", label: "scrypt Memory-Hard KDF Visualizer" },
      { href: "/homomorphic/", label: "Homomorphic Encryption Lab" },
      { href: "/ibe-pairings/", label: "Identity-Based Encryption & Pairings Lab" },
      { href: "/pqc-lattices/", label: "Post-Quantum Lattice Cryptography Lab" },
      { href: "/quantum-key-distribution/", label: "BB84 Quantum Key Distribution Lab" },
      { href: "/srp-lab/", label: "SRP-6a Password Handshake Lab" },
      { href: "/threshold-crypto/", label: "Threshold Cryptography & DKG Lab" },
    ],
  },
  {
    title: "Technical Guides & Roadmaps",
    links: [
      { href: "/docs/secret-recovery/", label: "Shamir Secret Sharing Guide" },
      { href: "/docs/tls13-handshake/", label: "TLS 1.3 Handshake Technical Guide" },
      { href: "/resources/roadmap/", label: "Cryptography Learning Roadmap" },
    ],
  },
];

export default function ReferenceHubPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gradient-to-br dark:from-[#081419] dark:via-[#09090B] dark:to-[#120d1d]">
      <Navbar />

        <ReferencePageTemplate
        title="Reference Hub"
        description="Access all CryptoViz learning material from one place. Browse documentation, glossary terms, resources, standards, case studies and videos while keeping the existing learning routes intact."
        eyebrow="Unified Knowledge Hub"
        breadcrumbs={[
          { label: "Reference" },
          { label: "Reference Hub" },
        ]}
      >
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {sections.map((section) => (
            <div
              key={section.title}
              className="rounded-2xl border border-zinc-200 dark:border-[#2A2A31] bg-white dark:bg-[#16161A] p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#00C2AE]"
            >
              <span className="text-xs font-bold uppercase tracking-widest text-[#00C2AE]">
                {section.badge}
              </span>

              <h2 className="mt-3 text-2xl font-bold text-zinc-900 dark:text-white">
                {section.title}
              </h2>

              <p className="mt-3 text-sm leading-7 text-zinc-600 dark:text-[#B3B3B8]">
                {section.description}
              </p>

              <Link
                href={section.href}
                className="mt-6 inline-flex items-center rounded-xl bg-[#00C2AE] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#00a896]"
              >
                Explore →
              </Link>

              <div className="mt-8 border-t border-zinc-200 dark:border-[#2A2A31] pt-5">
                <h3 className="mb-3 text-sm font-semibold text-zinc-800 dark:text-white">
                  Related Resources
                </h3>

                <div className="flex flex-wrap gap-2">
                  {section.related.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="rounded-lg bg-zinc-100 dark:bg-[#101013] px-3 py-1 text-xs text-zinc-700 dark:text-zinc-300 transition hover:bg-[#00C2AE] hover:text-white"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <section
          aria-labelledby="reference-interactive-labs-heading"
          className="mt-14 space-y-6 border-t border-zinc-200 pt-10 dark:border-[#2A2A31]"
        >
          <div className="max-w-3xl">
            <h2
              id="reference-interactive-labs-heading"
              className="text-2xl font-bold text-zinc-900 dark:text-white"
            >
              Interactive Labs, Math &amp; Technical Guides
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-[#B3B3B8]">
              Jump directly to specialized CryptoViz sandboxes covering cryptanalysis, finite-field math, key derivation functions, post-quantum cryptography, and protocol specifications.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {LAB_AND_GUIDE_GROUPS.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#2A2A31] dark:bg-[#16161A]"
              >
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  {group.title}
                </h3>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-teal-700 underline decoration-teal-500/30 underline-offset-4 transition hover:text-teal-500 dark:text-teal-300"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </ReferencePageTemplate>
    </div>
  );
}