import type { Metadata } from 'next';
import type { CipherDefinition } from '@/lib/cipher/registry';

export const SITE_URL = 'https://www.cryptovizapp.xyz';
export const SITE_NAME = 'CryptoViz';
export const DEFAULT_TITLE =
  'CryptoViz — Interactive Cryptography Visualizer & Learning Platform';
export const DEFAULT_DESCRIPTION =
  'Explore, visualize, and learn cryptographic algorithms step-by-step. Interactive ciphers, hashing, key exchange, and modern encryption — all in your browser.';
export const OG_IMAGE_PATH = '/assets/og-sharing-banner.png';
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT = 'CryptoViz — Interactive Cryptography Visualizer';
export const TWITTER_CREATOR = '@CryptoViz';

const CATEGORY_LABELS: Record<CipherDefinition['category'], string> = {
  classical: 'Classical Cryptography',
  symmetric: 'Symmetric Encryption',
  asymmetric: 'Asymmetric Cryptography',
  hash: 'Cryptographic Hashing',
};

const SECURITY_LABELS: Record<CipherDefinition['securityStatus'], string> = {
  recommended: 'NIST/industry-recommended',
  secure: 'cryptographically secure',
  legacy: 'legacy compatibility',
  deprecated: 'deprecated — avoid in new systems',
  broken: 'educational / historically broken',
  experimental: 'experimental / research-grade',
};

/**
 * Normalizes an internal route path into its canonical production URL with trailing slash.
 */
export function canonicalUrl(routePath: string): string {
  const withoutHash = routePath.split('#')[0];
  const cleanPath = withoutHash.split('?')[0].trim();
  const withLeading = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  const normalized = withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
  return normalized === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

export interface PageMetadataOptions {
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  openGraphTitle?: string;
  openGraphDescription?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
  canonicalPath?: string;
}

/**
 * Builds consistent route-level Next.js Metadata including self-referencing canonical,
 * Open Graph tags, Twitter/X card metadata, and optional robots exclusion directives.
 */
export function buildPageMetadata({
  path,
  title,
  description,
  keywords,
  openGraphTitle,
  openGraphDescription,
  type = 'website',
  noIndex = false,
  canonicalPath,
}: PageMetadataOptions): Metadata {
  const canonicalTarget = canonicalPath
    ? canonicalUrl(canonicalPath)
    : canonicalUrl(path);
  const ogUrl = canonicalUrl(path);
  const ogTitle = openGraphTitle ?? title;
  const ogDesc = openGraphDescription ?? description;

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: Boolean(canonicalPath),
          },
        }
      : {}),
    ...(!noIndex || canonicalPath
      ? {
          alternates: {
            canonical: canonicalTarget,
          },
        }
      : {}),
    openGraph: {
      title: ogTitle,
      description: ogDesc,
      url: ogUrl,
      siteName: SITE_NAME,
      images: [
        {
          url: OG_IMAGE_URL,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: OG_IMAGE_ALT,
        },
      ],
      locale: 'en_IN',
      type,
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDesc,
      images: [OG_IMAGE_URL],
      creator: TWITTER_CREATOR,
    },
  };
}

/**
 * Formats a technically accurate, natural page title for a dynamic cipher route without awkward word doubling.
 */
export function formatCipherTitle(cipher: CipherDefinition): string {
  const { name, category } = cipher;
  if (/visualizer/i.test(name)) {
    return `${name} | ${SITE_NAME}`;
  }

  switch (category) {
    case 'classical':
      return /cipher|code/i.test(name)
        ? `${name} Visualizer | ${SITE_NAME}`
        : `${name} Cipher Visualizer | ${SITE_NAME}`;
    case 'symmetric':
      return /cipher/i.test(name)
        ? `${name} Visualizer | ${SITE_NAME}`
        : `${name} Encryption Visualizer | ${SITE_NAME}`;
    case 'hash':
      return /kdf|mac|prf|cipher|function|checksum/i.test(name)
        ? `${name} Visualizer | ${SITE_NAME}`
        : `${name} Hashing Visualizer | ${SITE_NAME}`;
    case 'asymmetric':
      return /cipher|signature|exchange|kem|protocol|scheme/i.test(name)
        ? `${name} Visualizer | ${SITE_NAME}`
        : `${name} Algorithm Visualizer | ${SITE_NAME}`;
  }
}

function trimDescription(text: string, maxLength = 165): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const slice = clean.slice(0, maxLength);
  const sentenceEnd = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  if (sentenceEnd >= 90) {
    return slice.slice(0, sentenceEnd + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(' ');
  const clipped = lastSpace > 90 ? slice.slice(0, lastSpace) : slice.slice(0, maxLength - 1);
  return `${clipped.replace(/[,:;.\-–—\s]+$/, '')}.`;
}

/**
 * Generates unique, registry-grounded SEO metadata for `/visualizer/[cipher]/`.
 */
export function buildCipherMetadata(cipher: CipherDefinition): Metadata {
  const title = formatCipherTitle(cipher);
  const categoryLabel = CATEGORY_LABELS[cipher.category];
  const securityLabel = SECURITY_LABELS[cipher.securityStatus];
  const keyNote =
    cipher.keySize && !/^none\b/i.test(cipher.keySize.trim())
      ? `, ${cipher.keySize} key`
      : '';
  const baseDesc = cipher.description.replace(/\s+/g, ' ').trim();

  const rawDescription =
    baseDesc.length >= 60
      ? `Interactive ${cipher.name} visualizer (${categoryLabel}, ${securityLabel}${keyNote}): ${baseDesc}`
      : `Interactive ${cipher.name} visualizer for ${categoryLabel.toLowerCase()} (${securityLabel}${keyNote}): ${baseDesc} Explore step-by-step state transitions in your browser.`;

  const description = trimDescription(rawDescription, 175);

  return buildPageMetadata({
    path: `/visualizer/${cipher.id}/`,
    title,
    description,
    keywords: [
      cipher.name,
      `${cipher.name} visualizer`,
      categoryLabel,
      'cryptography visualizer',
    ],
  });
}
