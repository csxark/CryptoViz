import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import SecurityGamesClient from './SecurityGamesClient';

export const metadata: Metadata = buildPageMetadata({
  path: '/security-games/',
  title: 'Cryptographic Security Game Simulator (IND-CPA/CCA2) | CryptoViz',
  description:
    'Play the adversary in interactive IND-CPA, IND-CCA1, IND-CCA2, and EUF-CMA reduction games to see why nonce randomness and ciphertext integrity matter.',
});

export default function SecurityGamesPage() {
  return <SecurityGamesClient />;
}
