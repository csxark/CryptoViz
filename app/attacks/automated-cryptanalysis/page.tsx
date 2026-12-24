import type { Metadata } from "next";
import { AutomatedCryptanalysisWorkbench } from "../../../components/attacks/AutomatedCryptanalysisWorkbench";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/automated-cryptanalysis/',
  title: "Automated Cryptanalysis Solver | CryptoViz",
  description: "Interactive educational solver using heuristic optimization and quadgram language models to break monoalphabetic substitution ciphers automatically.",
});

export default function AutomatedCryptanalysisPage() {
  return (
    <div className="bg-slate-950">
      <AutomatedCryptanalysisWorkbench />
    </div>
  );
}