import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import ChallengeClient from './ChallengeClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/challenge/',
  title: 'Cryptography Practice Challenges & Question Bank | CryptoViz',
  description:
    'Build cryptography mastery with daily challenges, curated question banks, timed decryption drills, and shareable custom cipher puzzles.',
});

export default function ChallengePage() {
  return <ChallengeClient />;
}
