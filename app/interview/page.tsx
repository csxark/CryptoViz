import type { Metadata } from "next";
import InterviewHub from "@/components/InterviewHub";
import { buildPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = buildPageMetadata({
  path: "/interview/",
  title: "Cryptography Interview Hub — Flashcards & Scenarios | CryptoViz",
  description:
    "Prepare for cryptography and security engineering interviews with curated flashcards, multiple-choice questions, and practical protocol scenarios.",
});

export default function InterviewPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="text-4xl font-bold mb-4">
        Cryptography Interview Hub
      </h1>

      <p className="text-gray-600 dark:text-gray-300 mb-8">
        Practice cryptography interview questions through flashcards,
        MCQs and real-world security scenarios.
      </p>

      <InterviewHub />
    </div>
  );
}
