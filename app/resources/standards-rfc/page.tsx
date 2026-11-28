import type { Metadata } from "next";
import StandardsRfcExplorer from "../../../components/resources/StandardsRfcExplorer";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/resources/standards-rfc/',
  title: "Standards & RFC Explorer | CryptoViz",
  description: "Responsive explorer for cryptography RFCs, FIPS standards, and NIST publications with filters, summaries, and source links.",
});

export default function StandardsRfcExplorerPage() {
  return <StandardsRfcExplorer />;
}
