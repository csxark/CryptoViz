import type { Metadata } from "next";
import DocumentationPage from "./DocumentationPage";
import { buildPageMetadata } from '@/lib/seo/site';
import EducationalContent from '@/components/seo/EducationalContent';

export const metadata: Metadata = buildPageMetadata({
  path: '/docs/',
  title: "Documentation | CryptoViz",
  description: "Browse CryptoViz guides to its interactive cryptography tools, algorithm concepts, examples, implementation notes, and learning resources.",
});

export default function Page() {
  return <><DocumentationPage /><EducationalContent sections={[
    { heading: 'Find a guide by topic', paragraphs: ['The documentation hub groups guides for general platform use and individual algorithms. Use the topic list and search controls to locate explanations, worked examples, code snippets, references, and links to related interactive tools where those materials are available.'] },
    { heading: 'How CryptoViz is organized', paragraphs: ['CryptoViz is a Next.js and React application. Page routes provide the learning hubs and visualizer entry points; reusable React components render interactive interfaces, while selected computational workloads run in Web Workers. The documentation includes architecture and worker guides as well as feature-specific explanations.'] },
    { heading: 'Continue learning', paragraphs: ['Start with the learning paths for a guided progression, use the glossary for concise definitions, and open a visualizer to experiment with an algorithm or protocol. The docs interface also supports topic filtering and local reading progress in the browser.'], links: [{ href: '/learning-paths/', label: 'Explore learning paths' }, { href: '/glossary/', label: 'Browse the cryptography glossary' }, { href: '/visualizer/', label: 'Open the visualizer library' }, { href: '/docs/architecture/', label: 'Read the architecture guide' }, { href: '/docs/worker-architecture/', label: 'Read the worker architecture guide' }] },
  ]} /></>;
}
