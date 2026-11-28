import type { Metadata } from "next";
import StandardsLibrary from "@/components/StandardsLibrary";
import { buildPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = buildPageMetadata({
  path: "/docs/standards/",
  title: "NIST & RFC Cryptographic Standards Library | CryptoViz",
  description:
    "Searchable reference covering foundational NIST FIPS/SP publications and IETF RFCs for encryption, hashing, key exchange, and TLS.",
});

export default function StandardsPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="text-4xl font-bold mb-4">
        📚 NIST & RFC Standards Library
      </h1>

      <p className="text-gray-600 dark:text-gray-300 mb-8">
        Explore important cryptographic standards including NIST
        publications and IETF RFCs through an interactive searchable
        reference.
      </p>

      <StandardsLibrary />
    </div>
  );
}