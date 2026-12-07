import type { Metadata } from "next";
import InterviewHub from "@/components/InterviewHub";
import { buildPageMetadata } from "@/lib/seo/site";
import EducationalContent from "@/components/seo/EducationalContent";

export const metadata: Metadata = buildPageMetadata({
  path: "/interview/",
  title: "Cryptography Interview Questions and Practice | CryptoViz",
  description:
    "Practice cryptography and security engineering interview questions with flashcards, multiple-choice quizzes, and practical protocol scenarios.",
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
      <EducationalContent sections={[
        { heading: 'A useful cryptography interview framework', paragraphs: ['Start by identifying the security goal, threat model, key ownership, and protocol boundary. Explain what the primitive guarantees and what it does not, then connect the design to a standard construction rather than treating a cipher as a complete protocol.'] },
        { heading: 'Core topics to prepare', paragraphs: ['Interview questions often combine mathematical foundations with practical engineering decisions. Be ready to distinguish confidentiality, integrity, authentication, and non-repudiation, and to explain how keys and nonces are used.'], bullets: ['Symmetric encryption: AES and authenticated modes such as GCM.', 'Public-key cryptography: RSA, elliptic-curve key agreement, and signatures.', 'Hashing and key derivation: collision resistance, HMAC, salts, and password hashing.', 'Secure communication: certificates, TLS handshakes, and transcript authentication.'] },
        { heading: 'Practice the reasoning, not only definitions', paragraphs: ['For a scenario, state your assumptions, name the failure mode, and propose a standard, testable mitigation. For example, repeated nonces in some AEAD modes can expose plaintext relationships or undermine authentication; a strong answer explains how nonce uniqueness is enforced and monitored.'] },
        { heading: 'Using this practice hub', paragraphs: ['Choose multiple-choice questions to check recall, flashcards to rehearse concise explanations, or scenarios to practice applying concepts. Reveal each answer after attempting it, then use the explanation and reference shown with the question to guide follow-up study.'] , links: [{ href: '/learning-paths/', label: 'Follow a cryptography learning path' }, { href: '/visualizer/rsa/', label: 'Explore the RSA visualizer' }, { href: '/protocols/', label: 'Study cryptographic protocols' }] },
        { heading: 'Common interview mistakes', paragraphs: ['Do not call Base64 encryption, describe a hash as reversible, or claim that encryption alone guarantees authenticity. Avoid inventing cryptographic primitives; explain how established algorithms are composed and where implementation details such as nonce handling, padding, and key rotation matter.'] },
      ]} />
    </div>
  );
}
