import type { Metadata } from "next";
import CipherIdentifier from "../../components/cryptanalysis/CipherIdentifier";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/footer";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/cipher-identifier/',
  title: "Cipher Identifier and Analysis Tool | CryptoViz",
  description: "Analyze unknown text with frequency, index-of-coincidence, entropy, Kasiski, and pattern tests. Compare clues that may indicate a classical cipher.",
});

export default function CipherIdentifierPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Navbar />
      <div className="flex-1">
        <CipherIdentifier />
      </div>
      <Footer />
    </div>
  );
}
