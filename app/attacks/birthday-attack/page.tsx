import type { Metadata } from "next";
import BirthdayAttackSimulator from "../../../components/attacks/BirthdayAttackSimulator";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/birthday-attack/',
  title: "Birthday Attack Simulator | CryptoViz",
  description: "Interactive educational simulator for exploring the birthday paradox and testing collision resistance of various hash sizes.",
});

export default function BirthdayAttackPage() {
  return (
    <div className="bg-slate-950">
      <BirthdayAttackSimulator />
    </div>
  );
}
