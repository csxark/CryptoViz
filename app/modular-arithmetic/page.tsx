import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import ModularArithmeticClient from './ModularArithmeticClient';
import EducationalContent from '@/components/seo/EducationalContent';

export const metadata: Metadata = buildPageMetadata({
  path: '/modular-arithmetic/',
  title: 'Modular Arithmetic and Number Theory Lab | CryptoViz',
  description:
    'Practice modular addition, multiplication, exponentiation, inverses, and primality concepts. See how modular arithmetic supports RSA and Diffie-Hellman.',
});

export default function ModularArithmeticPage() {
  return <><ModularArithmeticClient /><EducationalContent sections={[
    { heading: 'Arithmetic modulo m', paragraphs: ['Working modulo m means keeping the remainder after division by a positive modulus. Integers with the same remainder are congruent, written a ≡ b (mod m). Addition, subtraction, and multiplication preserve congruence, which makes the integers modulo m a useful finite algebraic system.'] },
    { heading: 'Addition, multiplication, and exponentiation', paragraphs: ['For modulus 11, 8 + 7 ≡ 4 (mod 11), and 8 × 7 ≡ 1 (mod 11). Modular exponentiation computes a^e mod m without constructing the potentially enormous value a^e; repeated squaring reduces intermediate values after each multiplication. The playground lets you change the operands and modulus to see these operations and multiplication tables.'] },
    { heading: 'Greatest common divisor and modular inverses', paragraphs: ['An inverse of a modulo m is a value x satisfying ax ≡ 1 (mod m). It exists exactly when gcd(a, m) = 1. The Euclidean algorithm finds the gcd; the extended Euclidean algorithm also finds coefficients u and v such that ua + vm = gcd(a, m), giving the inverse u mod m when the gcd is one.'] },
    { heading: 'Why cryptography uses modular arithmetic', paragraphs: ['RSA encryption and decryption use modular exponentiation with a composite modulus. Diffie-Hellman uses exponentiation in a finite cyclic group, often represented with modular arithmetic. These are educational examples: the security of real protocols also depends on parameter choices, padding or key encapsulation, authentication, and careful implementation.'] , links: [{ href: '/visualizer/rsa/', label: 'Explore RSA concepts' }, { href: '/visualizer/dh/', label: 'Explore Diffie-Hellman' }, { href: '/finite-field/', label: 'Compare finite-field operations' }, { href: '/learning-paths/', label: 'Follow a cryptography learning path' }] },
    { heading: 'Common questions', paragraphs: ['Does every nonzero value have an inverse? Only when it is relatively prime to the modulus. Is a prime modulus always required? No, but prime moduli give a field in which every nonzero element has an inverse; composite moduli can contain nonzero values without inverses.'] },
  ]} /></>;
}
