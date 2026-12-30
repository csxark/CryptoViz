import type { Metadata } from 'next';
import type { CipherDefinition } from '@/lib/cipher/registry';

export const SITE_URL = 'https://www.cryptovizapp.xyz';
export const SITE_NAME = 'CryptoViz';
export const DEFAULT_TITLE = 'Interactive Cryptography Learning Platform | CryptoViz';
export const DEFAULT_DESCRIPTION =
  'Learn cryptography through interactive visualizations of ciphers, hashing, key exchange, and security concepts. Explore algorithms step by step in your browser.';
export const OG_IMAGE_PATH = '/assets/og-sharing-banner.png';
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT = 'CryptoViz — Interactive Cryptography Visualizer';
export const TWITTER_CREATOR = '@CryptoViz';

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

function htmlEscapedLength(text: string): number {
  return text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').length;
}

function trimDescription(text: string, maxLength = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (htmlEscapedLength(clean) <= maxLength) return clean;
  let limit = maxLength - 1;
  while (limit > 80) {
    const slice = clean.slice(0, limit);
    const sentenceEnd = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
    if (sentenceEnd >= 90) {
      const candidate = slice.slice(0, sentenceEnd + 1).trim();
      if (htmlEscapedLength(candidate) <= maxLength) return candidate;
    }
    const lastSpace = slice.lastIndexOf(' ');
    const clipped = lastSpace > 90 ? slice.slice(0, lastSpace) : slice;
    const candidate = `${clipped.replace(/[,:;.\-–—\s]+$/, '')}…`;
    if (htmlEscapedLength(candidate) <= maxLength) return candidate;
    limit -= 5;
  }
  return `${clean.slice(0, 80).trim()}…`;
}

/**
 * Generates unique, registry-grounded SEO metadata for `/visualizer/[cipher]/`.
 */
export function buildCipherMetadata(cipher: CipherDefinition): Metadata {
  const rawTitle = formatCipherTitle(cipher);
  const title =
    htmlEscapedLength(rawTitle) <= 60
      ? rawTitle
      : `${cipher.name} | ${SITE_NAME}`;
  const baseDesc = cipher.description.replace(/\s+/g, ' ').trim();
  const description = trimDescription(
    `Interactive ${cipher.name} visualizer: ${baseDesc}`,
  );

  return buildPageMetadata({
    path: `/visualizer/${cipher.id}/`,
    title,
    description,
    keywords: [
      cipher.name,
      `${cipher.name} visualizer`,
      'cryptography visualizer',
    ],
  });
}
