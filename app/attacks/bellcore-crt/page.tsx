import type { Metadata } from "next";
import BellcoreFaultSimulator from "../../../components/attacks/BellcoreFaultSimulator";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/footer";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/bellcore-crt/',
  title: "RSA-CRT Bellcore Fault Attack Simulator | CryptoViz",
  description: "Interactive educational simulator demonstrating how transient bit-flips during Chinese Remainder Theorem calculations can instantly factor RSA moduli via GCD computation.",
});

export default function BellcoreCRTPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Navbar />
      <div className="flex-1">
        <BellcoreFaultSimulator />
      </div>
      <Footer />
    </div>
  );
}