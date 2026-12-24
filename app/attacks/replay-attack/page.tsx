import ReplayAttackSimulator from '../../../components/attacks/ReplayAttackSimulator'
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/attacks/replay-attack/',
  title: 'Replay Attack Simulator | CryptoViz',
  description: 'Simulate packet interception and retransmission in authenticated network protocols.',
});

export default function ReplayAttackPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <ReplayAttackSimulator />
    </div>
  )
}
