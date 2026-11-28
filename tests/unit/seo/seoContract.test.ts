import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  SITE_URL,
  OG_IMAGE_URL,
  canonicalUrl,
  buildPageMetadata,
  buildCipherMetadata,
} from '@/lib/seo/site';
import { CIPHER_REGISTRY } from '@/lib/cipher/registry';
import { CASE_STUDIES } from '@/lib/case-studies/data';
import { LEARNING_PATHS } from '@/lib/learning-paths/data';
import sitemap from '@/app/sitemap';
import { generateMetadata as generateCipherMetadata } from '@/app/visualizer/[cipher]/page';
import { generateMetadata as generatePathMetadata } from '@/app/learning-paths/[pathId]/page';
import { generateMetadata as generateLessonMetadata } from '@/app/learning-paths/[pathId]/[lessonId]/page';
import { generateMetadata as generateCaseStudyMetadata } from '@/app/case-studies/[id]/page';

const ROOT = process.cwd();

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  const pngSig = '89504e470d0a1a0a';
  expect(buf.subarray(0, 8).toString('hex')).toBe(pngSig);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe('Phase 1–5 SEO Configuration & Metadata Contract', () => {
  it('uses https://www.cryptovizapp.xyz as the single canonical production origin', () => {
    expect(SITE_URL).toBe('https://www.cryptovizapp.xyz');
    expect(canonicalUrl('/')).toBe('https://www.cryptovizapp.xyz/');
    expect(canonicalUrl('/benchmark')).toBe('https://www.cryptovizapp.xyz/benchmark/');
    expect(canonicalUrl('/visualizer/aes/?mode=cbc')).toBe(
      'https://www.cryptovizapp.xyz/visualizer/aes/',
    );
  });

  it('removes legacy cryptoviz.app domain and global canonical from root SEO config', () => {
    const layoutSrc = fs.readFileSync(path.join(ROOT, 'app/layout.tsx'), 'utf8');
    const sitemapSrc = fs.readFileSync(path.join(ROOT, 'app/sitemap.ts'), 'utf8');
    const robotsTxt = fs.readFileSync(path.join(ROOT, 'public/robots.txt'), 'utf8');
    const seoSiteSrc = fs.readFileSync(path.join(ROOT, 'lib/seo/site.ts'), 'utf8');

    for (const content of [layoutSrc, sitemapSrc, robotsTxt, seoSiteSrc]) {
      expect(content).not.toContain('cryptoviz.app');
    }

    expect(layoutSrc).toContain('metadataBase: new URL(SITE_URL)');
    expect(layoutSrc).not.toMatch(/canonical\s*:/);
    expect(robotsTxt).toContain('Sitemap: https://www.cryptovizapp.xyz/sitemap.xml');
  });

  it('provides valid existing OG sharing banner (1200x630 PNG) and favicon assets', () => {
    const ogPath = path.join(ROOT, 'public/assets/og-sharing-banner.png');
    const icoPath = path.join(ROOT, 'public/favicon.ico');
    const svgPath = path.join(ROOT, 'app/icon.svg');

    expect(fs.existsSync(ogPath)).toBe(true);
    expect(fs.existsSync(icoPath)).toBe(true);
    expect(fs.existsSync(svgPath)).toBe(true);
    expect(fs.statSync(icoPath).size).toBeGreaterThan(100);

    const dims = readPngDimensions(ogPath);
    expect(dims).toEqual({ width: 1200, height: 630 });
    expect(OG_IMAGE_URL).toBe('https://www.cryptovizapp.xyz/assets/og-sharing-banner.png');
  });

  it('builds complete self-canonical, Open Graph, and Twitter metadata per page', () => {
    const meta = buildPageMetadata({
      path: '/rainbow-table/',
      title: 'Rainbow Table Simulator | CryptoViz',
      description: 'Interactive demonstration of rainbow tables and cryptographic salting.',
    });

    expect(meta.alternates?.canonical).toBe('https://www.cryptovizapp.xyz/rainbow-table/');
    expect(meta.openGraph?.url).toBe('https://www.cryptovizapp.xyz/rainbow-table/');
    expect(meta.openGraph?.title).toBe('Rainbow Table Simulator | CryptoViz');
    expect(meta.twitter?.title).toBe('Rainbow Table Simulator | CryptoViz');
  });

  it('generates unique, technically accurate metadata across all CIPHER_REGISTRY entries', async () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const cipher of CIPHER_REGISTRY) {
      const meta = buildCipherMetadata(cipher);
      expect(typeof meta.title).toBe('string');
      expect(typeof meta.description).toBe('string');
      expect((meta.description as string).length).toBeGreaterThanOrEqual(50);
      expect((meta.alternates?.canonical as string)).toBe(
        `https://www.cryptovizapp.xyz/visualizer/${cipher.id}/`,
      );
      titles.add(meta.title as string);
      descriptions.add(meta.description as string);
    }

    expect(titles.size).toBe(CIPHER_REGISTRY.length);
    expect(descriptions.size).toBe(CIPHER_REGISTRY.length);

    const aesMeta = await generateCipherMetadata({ params: Promise.resolve({ cipher: 'aes' }) });
    expect(aesMeta.title).toBe('AES Encryption Visualizer | CryptoViz');
    expect(aesMeta.alternates?.canonical).toBe('https://www.cryptovizapp.xyz/visualizer/aes/');

    const rsaMeta = await generateCipherMetadata({ params: Promise.resolve({ cipher: 'rsa' }) });
    expect(rsaMeta.title).toContain('RSA');
    expect(rsaMeta.alternates?.canonical).toBe('https://www.cryptovizapp.xyz/visualizer/rsa/');

    const unknownMeta = await generateCipherMetadata({
      params: Promise.resolve({ cipher: 'non-existent-cipher-xyz' }),
    });
    expect(unknownMeta.robots).toEqual({ index: false, follow: false });
  });

  it('generates valid dynamic metadata for learning paths, lessons, and case studies', async () => {
    const pathItem = LEARNING_PATHS[0];
    const lessonItem = pathItem.lessons[0];
    const studyItem = CASE_STUDIES[0];

    const pathMeta = await generatePathMetadata({ params: Promise.resolve({ pathId: pathItem.id }) });
    expect(pathMeta.title).toContain(pathItem.title);
    expect(pathMeta.alternates?.canonical).toBe(
      `https://www.cryptovizapp.xyz/learning-paths/${pathItem.id}/`,
    );

    const lessonMeta = await generateLessonMetadata({
      params: Promise.resolve({ pathId: pathItem.id, lessonId: lessonItem.id }),
    });
    expect(lessonMeta.title).toContain(lessonItem.title);
    expect(lessonMeta.alternates?.canonical).toBe(
      `https://www.cryptovizapp.xyz/learning-paths/${pathItem.id}/${lessonItem.id}/`,
    );

    const studyMeta = await generateCaseStudyMetadata({
      params: Promise.resolve({ id: studyItem.id }),
    });
    expect(studyMeta.title).toContain(studyItem.title);
    expect(studyMeta.alternates?.canonical).toBe(
      `https://www.cryptovizapp.xyz/case-studies/${studyItem.id}/`,
    );

    const missingPath = await generatePathMetadata({
      params: Promise.resolve({ pathId: 'unknown-path' }),
    });
    expect(missingPath.robots).toEqual({ index: false, follow: false });

    const missingLesson = await generateLessonMetadata({
      params: Promise.resolve({ pathId: pathItem.id, lessonId: 'unknown-lesson' }),
    });
    expect(missingLesson.robots).toEqual({ index: false, follow: false });
  });

  it('builds a clean deduplicated sitemap with www.cryptovizapp.xyz and curated exclusions', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.length).toBeGreaterThan(300);
    expect(new Set(urls).size).toBe(urls.length);

    for (const entry of entries) {
      expect(entry.url.startsWith('https://www.cryptovizapp.xyz/')).toBe(true);
      expect(entry.url.endsWith('/')).toBe(true);
      expect(entry.lastModified).toBeUndefined();
    }

    const mustInclude = [
      'https://www.cryptovizapp.xyz/',
      'https://www.cryptovizapp.xyz/benchmark/',
      'https://www.cryptovizapp.xyz/compare/',
      'https://www.cryptovizapp.xyz/challenge/',
      'https://www.cryptovizapp.xyz/rainbow-table/',
      'https://www.cryptovizapp.xyz/visualizer/aes/',
      'https://www.cryptovizapp.xyz/learning-paths/cryptography-fundamentals/',
      'https://www.cryptovizapp.xyz/case-studies/enigma/',
    ];
    for (const url of mustInclude) {
      expect(urls).toContain(url);
    }

    const mustExclude = [
      '/tests/worker/',
      '/tests/integration/',
      '/tests/snapshots/',
      '/benchmarks/history/',
      '/quality/reliability/',
      '/interoperability-test-lab/',
      '/test-vectors/',
      '/cipher-loader/',
      '/dashboard/',
      '/notes/',
      '/offline/',
      '/resources/sbox/',
      '/security-recommendation/',
    ];
    for (const excludedPath of mustExclude) {
      expect(urls).not.toContain(`https://www.cryptovizapp.xyz${excludedPath}`);
    }
  });

  it('removes useSearchParams CSR bailouts from benchmark, compare, and challenge pages', () => {
    const targets = [
      'app/benchmark/BenchmarkClient.tsx',
      'app/compare/CompareClient.tsx',
      'app/challenge/ChallengeClient.tsx',
    ];
    for (const rel of targets) {
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(src).not.toContain('useSearchParams');
      expect(src).not.toMatch(/Loading\s+.*workspace/i);
    }
  });
});
