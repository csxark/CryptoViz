import type { Metadata } from "next";
import WorkerArchitectureGuide from "../../../components/docs/WorkerArchitectureGuide";
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/docs/worker-architecture/',
  title: "Worker Architecture Documentation | CryptoViz",
  description: "Interactive documentation explaining CryptoViz Web Worker request, execution, response, error, and testing flow.",
});

export default function WorkerArchitectureDocumentationPage() {
  return <WorkerArchitectureGuide />;
}
