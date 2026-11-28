import type { Metadata } from "next";
import DictionaryAttackSimulator from "../../../components/attacks/DictionaryAttackSimulator";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/dictionary/',
  title: "Dictionary Attack Simulator | CryptoViz",
  description: "Interactive educational simulator showing how dictionary attacks compare likely passwords against a target hash.",
});

export default function DictionaryAttackPage() {
  return <DictionaryAttackSimulator />;
}
