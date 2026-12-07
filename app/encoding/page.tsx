import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/site';
import EncodingClient from './EncodingClient';
import EducationalContent from '@/components/seo/EducationalContent';

export const metadata: Metadata = buildPageMetadata({
  path: '/encoding/',
  title: 'Data Encoding Explorer: Hex, Base32 & Base64 | CryptoViz',
  description:
    'Compare hexadecimal (Base16), Base32, Base58, Base64, ASCII, and URL encoding side-by-side to understand data representation versus encryption.',
});

export default function EncodingPage() {
  return <><EncodingClient /><EducationalContent sections={[
    { heading: 'Encoding represents data in another format', paragraphs: ['Encoding maps data into a representation suited to a medium or protocol. It does not hide the data or require a secret key. Anyone who knows the format can decode it. RFC 4648 specifies Base16, Base32, and Base64 encodings; hexadecimal is especially useful for inspecting bytes, while Base64 packs binary data into text characters.'] },
    { heading: 'Choose a representation for the task', paragraphs: ['Hex uses two characters per byte and makes byte values easy to inspect. Base32 uses a restricted alphabet that can be useful when case-insensitive transcription matters. Base64 is compact for embedding bytes in text formats. Base58 omits visually ambiguous characters and is used by some address formats. ASCII maps a limited character set to byte values; URL percent-encoding escapes bytes that have special meaning in a URL.', 'Enter text in the converter and compare its byte, binary, hexadecimal, and encoded representations. The same input can have different text forms while preserving the same underlying bytes.'] },
    { heading: 'Encoding versus encryption', paragraphs: ['Encoding changes representation; encryption transforms plaintext using a key to provide confidentiality. Base64, hexadecimal, and URL encoding are not security protections. If a task requires modern confidentiality and integrity, use a vetted authenticated-encryption scheme through a well-maintained library rather than a text encoding or classical cipher.'] },
    { heading: 'Try a byte-level example', paragraphs: ['The text “A” is the byte 0x41 in ASCII-compatible UTF-8. That byte is shown as 65 in decimal, 01000001 in binary, “41” in hexadecimal, and “QQ==” in Base64. The underlying byte is unchanged; only its written form differs.'] , links: [{ href: '/encoding-errors/', label: 'Explore encoding errors and mojibake' }, { href: '/myth-busters/', label: 'Review common cryptography misconceptions' }, { href: '/cipher-sandbox/', label: 'Open the educational cipher sandbox' }] },
    { heading: 'Common questions', paragraphs: ['Does Base64 protect a password? No; it is reversible without a key. Why does Base64 sometimes end in “=” characters? Padding can complete the final encoded group. Can every arbitrary byte sequence be treated as text? Not safely: text decoding depends on a character encoding such as UTF-8, and invalid byte sequences may produce errors or replacement characters.'] },
  ]} /></>;
}
