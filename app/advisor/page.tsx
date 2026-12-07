import React from 'react'
import type { Metadata } from 'next'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/footer'
import PracticePageTemplate from "@/components/layout/PracticePageTemplate";
import CipherRecommendationAssistant from '../../components/advisor/CipherRecommendationAssistant'
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/advisor/',
  title: 'Algorithm Advisor | CryptoViz',
  description: 'Answer guided questions about your use case, security goals, and constraints to compare cryptographic algorithms and understand their trade-offs.',
});

export default function AdvisorPage() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-950 dark:bg-[#060816] dark:text-zinc-100 transition-colors duration-300">
      <Navbar />

       <PracticePageTemplate
        title="Algorithm Advisor"
        description="Select a real-world use case scenario or answer a step-by-step decision tree to discover recommended algorithms, security trade-offs, and implementation code snippets."
        eyebrow="Decision Support System"
        breadcrumbs={[
          {
            label: "Practice",
            href: "/visualizer/caesar/",
          },
          {
            label: "Algorithm Advisor",
          },
        ]}
      >

        <section aria-label="Algorithm Advisor">
          <CipherRecommendationAssistant />
        </section>
      </PracticePageTemplate>

      <Footer />
    </div>
  )
}
