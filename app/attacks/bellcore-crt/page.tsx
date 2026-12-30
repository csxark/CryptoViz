import type { Metadata } from "next";
import BellcoreFaultSimulator from "../../../components/attacks/BellcoreFaultSimulator";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/bellcore-crt/',
  title: "RSA-CRT Bellcore Fault Attack Simulator | CryptoViz",
  description: "Interactive simulator showing how a transient bit-flip during RSA-CRT signing lets an attacker instantly factor the RSA modulus via GCD.",
});

export default function BellcoreCRTPage() {
  return (
    <div className="bg-slate-950">
      <BellcoreFaultSimulator />
    </div>
  );
}