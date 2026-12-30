import type { Metadata } from "next";
import SubstitutionBreaker from "../../components/cryptanalysis/SubstitutionBreaker";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/footer";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/substitution-breaker/',
  title: "Substitution Cipher Breaker Lab | CryptoViz",
  description: "Crack monoalphabetic substitution ciphers interactively using frequency analysis, hill climbing, and simulated annealing in your browser.",
});

export default function SubstitutionBreakerPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Navbar />
      <div className="flex-1">
        <SubstitutionBreaker />
      </div>
      <Footer />
    </div>
  );
}
