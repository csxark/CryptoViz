import type { Metadata } from "next";
import EntropyCalculator from "../../../components/attacks/EntropyCalculator";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/footer";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/entropy-calculator/',
  title: "Password Entropy Calculator | CryptoViz",
  description: "Interactive educational tool for calculating the information entropy of passwords and understanding their cryptographic strength.",
});

export default function EntropyCalculatorPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Navbar />
      <div className="flex-1">
        <EntropyCalculator />
      </div>
      <Footer />
    </div>
  );
}
