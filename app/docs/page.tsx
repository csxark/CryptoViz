import type { Metadata } from "next";
import DocumentationPage from "./DocumentationPage";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/docs/',
  title: "Documentation | CryptoViz",
  description: "CryptoViz documentation styled with the same design system as the main website, including responsive navigation and themed docs cards.",
});

export default function Page() {
  return <DocumentationPage />;
}
