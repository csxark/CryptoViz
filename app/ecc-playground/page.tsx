import type { Metadata } from 'next'
import CurvePlayground from '../../components/ecc/CurvePlayground'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/footer'
import { buildPageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = buildPageMetadata({
  path: '/ecc-playground/',
  title: 'Elliptic-Curve Point-Arithmetic Playground | CryptoViz',
  description: 'Interactive elliptic-curve group law over F_p: point addition, scalar multiplication, and base-point orbits — the geometry behind ECDSA, ECDH and X25519.',
});

export default function EccPlaygroundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Navbar />
      <div className="flex-1">
        <CurvePlayground />
      </div>
      <Footer />
    </div>
  )
}
