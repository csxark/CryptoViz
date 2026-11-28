import type { Metadata } from "next";
import HashCollisionFinder from "../../components/hash/HashCollisionFinder";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/footer";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/hash-collision/',
  title: "Hash Collision Finder — Birthday Attack Simulator | CryptoViz",
  description: "Find hash collisions using the birthday attack method. Interactive educational tool demonstrating why hash function collision resistance matters for security.",
});

export default function HashCollisionPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Navbar />
      <div className="flex-1">
        <HashCollisionFinder />
      </div>
      <Footer />
    </div>
  );
}
