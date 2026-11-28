import ReplayAttackSimulator from '../../../components/attacks/ReplayAttackSimulator'
import Navbar from '../../../components/layout/Navbar'
import Footer from '../../../components/layout/footer'
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/replay-attack/',
  title: 'Replay Attack Simulator | CryptoViz',
  description: 'Simulate packet interception and retransmission in authenticated network protocols.',
});

export default function ReplayAttackPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#060816] text-zinc-900 dark:text-white transition-colors duration-300">
      <Navbar />
      <div className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        <ReplayAttackSimulator />
      </div>
      <Footer />
    </div>
  )
}
