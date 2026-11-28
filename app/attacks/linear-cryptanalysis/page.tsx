import type { Metadata } from "next"
import LinearCryptanalysisDemo from "../../../components/attacks/LinearCryptanalysisDemo"
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/linear-cryptanalysis/',
  title: "Linear Cryptanalysis Demo | CryptoViz",
  description: "Interactive linear cryptanalysis demo showing toy-cipher linear approximations, parity masks, probability, and bias.",
});

export default function LinearCryptanalysisDemoPage() {
  return <LinearCryptanalysisDemo />
}
