import type { Metadata } from "next";
import RsaAttackPlayground from "../../../components/attacks/RsaAttackPlayground";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/rsa/',
  title: "RSA Attack Playground | CryptoViz",
  description: "Educational RSA attack lab demonstrating Fermat factorization, Wiener's small private exponent attack, and common modulus failures.",
});

export default function RsaAttackPlaygroundPage() {
  return <RsaAttackPlayground />;
}
