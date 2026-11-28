import DifferentialCryptanalysisDemo from "../../../components/attacks/DifferentialCryptanalysisDemo"

import { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/differential-cryptanalysis/',
  title: "Differential Cryptanalysis Visualizer | CryptoViz",
  description: "Explore differential cryptanalysis by tracking output differences (ΔP → ΔC) across round pairs and analyzing S-box Difference Distribution Tables (DDT).",
});

export default function Page() {
  return <DifferentialCryptanalysisDemo />
}