import type { Metadata } from "next";
import ShannonEntropyWorkbench from "../../components/math/ShannonEntropyWorkbench";
import { buildPageMetadata } from "@/lib/seo/site";
import EducationalContent from "@/components/seo/EducationalContent";

export const metadata: Metadata = buildPageMetadata({
  path: "/entropy-workbench/",
  title: "Shannon Entropy and Perfect Secrecy Lab | CryptoViz",
  description:
    "Explore Shannon entropy, perfect secrecy, redundancy, and unicity distance interactively to understand fundamental cryptographic limits.",
});

export default function EntropyWorkbenchPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Information-Theoretic Security Workbench
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Explore Shannon&apos;s foundations of cryptography, perfect secrecy, and unicity distances.
        </p>
      </div>

      <ShannonEntropyWorkbench />
      <EducationalContent sections={[
        { heading: 'Shannon entropy measures uncertainty', paragraphs: ['For a discrete random variable X, Shannon entropy is H(X) = −Σ p(x) log₂ p(x), measured in bits. It is an average over the distribution: a uniform choice among eight outcomes has three bits of entropy, while a highly predictable distribution has less. The workbench compares entropy concepts and illustrates perfect secrecy and unicity distance.'] },
        { heading: 'Perfect secrecy and the one-time pad', paragraphs: ['Perfect secrecy means that observing the ciphertext does not change the probability assigned to any plaintext: P(M = m | C = c) = P(M = m), where defined. A one-time pad can provide this property when its key is uniformly random, at least as long as the message, kept secret, and never reused. Reusing a pad violates the conditions and can reveal relationships between messages.'] },
        { heading: 'Redundancy and unicity distance', paragraphs: ['Natural language contains statistical redundancy: some symbols and sequences occur more often than others. In classical cryptanalysis, unicity distance is an estimate of the ciphertext length at which the expected number of plausible keys approaches one under a simplified model. It is a theoretical estimate, not a guaranteed break point for every cipher or message.'] },
        { heading: 'Interpret the calculator carefully', paragraphs: ['Use the tabs to compare perfect-secrecy conditions, estimate a classical cipher’s unicity distance, and contrast Shannon with min-entropy for different distributions. The unicity estimate depends on assumed key-space entropy and language redundancy. Real messages, cipher structure, and attacker knowledge can differ from those assumptions. Shannon entropy is not a direct measure of cryptographic security, and high measured entropy alone does not prove a random-number source is unpredictable.'] , links: [{ href: '/entropy-harvesting/', label: 'Explore entropy collection and conditioning' }, { href: '/visualizer/otp/', label: 'Study the one-time pad visualizer' }, { href: '/learning-paths/', label: 'Continue through the learning paths' }] },
        { heading: 'Common questions', paragraphs: ['Is entropy the same as randomness? Entropy quantifies uncertainty in a model or sample distribution; it does not by itself establish that a source is independent or secure. Does a longer ciphertext always reveal the key? No. The unicity-distance idea depends on the cipher, key model, and plaintext redundancy.'] },
      ]} />
    </div>
  );
}
