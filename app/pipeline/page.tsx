import DagPipelineCanvas from "@/components/pipeline/DagPipelineCanvas";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/footer";
import PracticePageTemplate from "@/components/layout/PracticePageTemplate";
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/pipeline/',
  title: "Cryptographic DAG Pipeline Canvas | CryptoViz",
  description: "Connect cryptographic operations in an interactive directed-graph canvas. Inspect typed inputs, outputs, and intermediate buffers across a multi-step pipeline.",
});

export default function PipelinePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#060816] text-zinc-900 dark:text-white transition-colors duration-300">
      <Navbar />
      <PracticePageTemplate
        title="Cryptographic DAG Pipeline Canvas"
        description="Wire primitives together to build, evaluate, and visualize custom multi-stage protocol architectures like Hybrid Encryption and TLS 1.3."
        eyebrow="Protocol Architecture Canvas"
        breadcrumbs={[{ label: "Practice" }, { label: "DAG Pipeline" }]}
        hideHeader
      >
        <h1 className="sr-only">Cryptographic DAG Pipeline Canvas</h1>
        <DagPipelineCanvas />
      </PracticePageTemplate>

      <Footer />
    </div>
  );
}
