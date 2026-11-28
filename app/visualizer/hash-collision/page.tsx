import type { Metadata } from "next"
import HashCollisionPlayground from "../../../components/hash/HashCollisionPlayground"
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/visualizer/hash-collision/',
  title: "Hash Collision Playground | CryptoViz",
  description: "Interactive hash collision playground showing how truncated hash buckets can produce collisions.",
});

export default function HashCollisionPlaygroundPage() {
  return <HashCollisionPlayground />
}
