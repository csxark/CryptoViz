import type { Metadata } from "next"
import SideChannelPlayground from "../../../components/attacks/SideChannelPlayground"
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/side-channel/',
  title: "Side-Channel Attack Playground | CryptoViz",
  description: "Interactive side-channel attack playground with safe timing, cache, and power-style leakage simulations.",
});

export default function SideChannelPlaygroundPage() {
  return <SideChannelPlayground />
}
