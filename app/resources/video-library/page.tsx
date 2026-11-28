import type { Metadata } from "next"
import CryptographyVideoLibrary from "../../../components/resources/CryptographyVideoLibrary"
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/resources/video-library/',
  title: "Curated Cryptography Video Library | CryptoViz",
  description: "Responsive curated cryptography video library with tags, topics, difficulty filters, embedded previews, and learning recommendations.",
});

export default function CryptographyVideoLibraryPage() {
  return <CryptographyVideoLibrary />
}
