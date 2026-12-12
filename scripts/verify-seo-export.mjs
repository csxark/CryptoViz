#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'out');
const SITE_URL = 'https://www.cryptovizapp.xyz';

const NOINDEX_PATHS = new Set([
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
  '/security-recommendation/',
]);

const CONSOLIDATED_DUPLICATES = new Map([
  ['/resources/sbox/', 'https://www.cryptovizapp.xyz/sbox/'],
]);

function walkHtml(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtml(full));
    } else if (entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results.sort();
}

function routeFromHtml(filePath) {
  const rel = path.relative(OUT_DIR, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) {
    return '/' + rel.slice(0, -'index.html'.length);
  }
  return '/' + rel;
}

function extractAttr(html, regex) {
  const match = html.match(regex);
  return match ? match[1] : null;
}

function resolveExportedTarget(url) {
  let pathname;

  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }

  if (!pathname.startsWith('/')) {
    return null;
  }

  const outputRoot = path.resolve(OUT_DIR);
  const resolvedPath = path.resolve(outputRoot, `.${pathname}`);

  if (
    resolvedPath !== outputRoot &&
    !resolvedPath.startsWith(`${outputRoot}${path.sep}`)
  ) {
    return null;
  }

  const candidates = pathname.endsWith('/')
    ? [path.join(resolvedPath, 'index.html')]
    : [
        resolvedPath,
        path.join(resolvedPath, 'index.html'),
      ];

  return (
    candidates.find((candidate) => {
      try {
        return fs.statSync(candidate).isFile();
      } catch {
        return false;
      }
    }) ?? null
  );
}

assert.ok(fs.existsSync(OUT_DIR), `Missing static export directory: ${OUT_DIR}`);

// 1. Verify robots.txt
const robotsPath = path.join(OUT_DIR, 'robots.txt');
assert.ok(fs.existsSync(robotsPath), 'out/robots.txt missing');
const robots = fs.readFileSync(robotsPath, 'utf8');
assert.ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`), 'robots.txt sitemap mismatch');
assert.ok(!robots.includes('cryptoviz.app'), 'robots.txt references old domain');
assert.match(
  robots,
  /^User-agent:\s*\*$/im,
  'robots.txt missing wildcard user-agent',
);

assert.match(
  robots,
  /^Allow:\s*\/\s*$/im,
  'robots.txt must allow public crawling',
);

// 2. Verify image & icon assets
const ogBanner = path.join(OUT_DIR, 'assets/og-sharing-banner.png');
const faviconIco = path.join(OUT_DIR, 'favicon.ico');
const iconSvg = path.join(OUT_DIR, 'icon.svg');
assert.ok(fs.existsSync(ogBanner) && fs.statSync(ogBanner).size > 1000, 'OG banner missing');
assert.ok(fs.existsSync(faviconIco) && fs.statSync(faviconIco).size > 100, 'favicon.ico missing');
assert.ok(fs.existsSync(iconSvg) && fs.statSync(iconSvg).size > 50, 'icon.svg missing');

// 3. Verify sitemap.xml
const sitemapPath = path.join(OUT_DIR, 'sitemap.xml');
assert.ok(fs.existsSync(sitemapPath), 'out/sitemap.xml missing');
const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
assert.ok(!sitemapXml.includes('cryptoviz.app'), 'sitemap.xml references old domain');
assert.ok(!sitemapXml.includes('<lastmod>'), 'sitemap.xml should not emit synthetic lastmod dates');

const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.ok(locs.length > 300, `Expected > 300 sitemap URLs, found ${locs.length}`);
assert.equal(new Set(locs).size, locs.length, 'Duplicate <loc> entries found in sitemap.xml');

for (const loc of locs) {
  assert.ok(loc.startsWith(`${SITE_URL}/`), `Invalid sitemap origin: ${loc}`);
  assert.ok(loc.endsWith('/'), `Sitemap URL missing trailing slash: ${loc}`);
  const relPath = loc.slice(SITE_URL.length);
  assert.ok(!NOINDEX_PATHS.has(relPath), `Excluded route present in sitemap: ${relPath}`);
  assert.ok(!CONSOLIDATED_DUPLICATES.has(relPath), `Duplicate route present in sitemap: ${relPath}`);
  const htmlTarget =
    relPath === '/'
      ? path.join(OUT_DIR, 'index.html')
      : path.join(OUT_DIR, relPath.slice(1), 'index.html');
  assert.ok(fs.existsSync(htmlTarget), `Sitemap URL missing built HTML: ${htmlTarget}`);
}

// 3.1. Verify llms.txt
const llmsPath = path.join(OUT_DIR, 'llms.txt');

assert.ok(fs.existsSync(llmsPath), 'out/llms.txt missing');

const llmsText = fs.readFileSync(llmsPath, 'utf8');

assert.ok(
  llmsText.trim().startsWith('# CryptoViz'),
  'llms.txt must start with the CryptoViz heading',
);

assert.ok(
  llmsText.length > 250,
  'llms.txt is unexpectedly small',
);

const sitemapLocSet = new Set(locs);

const llmsUrls = [
  ...llmsText.matchAll(/https:\/\/www\.cryptovizapp\.xyz\/[^\s)]*/g),
].map(([url]) => url.replace(/[.,;]+$/, ''));

assert.ok(
  llmsUrls.length >= 10,
  `Expected at least 10 curated URLs in llms.txt, found ${llmsUrls.length}`,
);

assert.equal(
  new Set(llmsUrls).size,
  llmsUrls.length,
  'Duplicate URLs found in llms.txt',
);

assert.ok(
  llmsUrls.includes(`${SITE_URL}/`),
  'llms.txt must reference the homepage',
);

for (const link of llmsUrls) {
  const parsedUrl = new URL(link);

  assert.equal(
    parsedUrl.origin,
    SITE_URL,
    `Non-canonical URL found in llms.txt: ${link}`,
  );

  assert.ok(
    parsedUrl.pathname.endsWith('/'),
    `llms.txt URL missing trailing slash: ${link}`,
  );

  assert.ok(
    sitemapLocSet.has(parsedUrl.href),
    `llms.txt references a URL missing from sitemap.xml: ${link}`,
  );
}

// 4. Verify all exported HTML pages
const htmlFiles = walkHtml(OUT_DIR);
const seenIndexableTitles = new Map();
const seenIndexableDescriptions = new Map();
const indexableChecked = [];

let jsonLdBlocksChecked = 0;
let internalLinksChecked = 0;

const CANONICAL_HOSTNAME = new URL(SITE_URL).hostname.toLowerCase();
const APEX_HOSTNAME = CANONICAL_HOSTNAME.replace(/^www\./, '');

for (const file of htmlFiles) {
  const route = routeFromHtml(file);
  if (route === '/404.html' || route === '/_not-found.html' || route === '/404/' || route === '/_not-found/') {
    continue;
  }

  const html = fs.readFileSync(file, 'utf8');
  assert.ok(!html.includes('https://cryptoviz.app'), `Old domain leaked in ${route}`);

  // 4.1. Validate every JSON-LD block
  const jsonLdBlocks = [
    ...html.matchAll(
      /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ];

  const parsedJsonLd = [];

  for (const [, jsonText] of jsonLdBlocks) {
    try {
      parsedJsonLd.push(JSON.parse(jsonText));
    } catch (error) {
      throw new Error(
        `Invalid JSON-LD in ${route}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    jsonLdBlocksChecked += 1;
  }

  // The homepage must retain the existing core structured-data types.
  if (route === '/') {
    const nodes = parsedJsonLd.flatMap((item) =>
      Array.isArray(item['@graph'])
        ? item['@graph']
        : [item],
    );

    const schemaTypes = new Set(
      nodes.flatMap((node) =>
        Array.isArray(node['@type'])
          ? node['@type']
          : [node['@type']],
      ),
    );

    for (const requiredType of [
      'Organization',
      'WebSite',
      'SoftwareApplication',
    ]) {
      assert.ok(
        schemaTypes.has(requiredType),
        `Homepage JSON-LD missing ${requiredType} schema`,
      );
    }
  }

  // 4.2. Validate same-site internal links across exported HTML.
  const anchors = [
    ...html.matchAll(
      /<a\b[^>]*\bhref=(?:"([^"]*)"|'([^']*)')[^>]*>/gi,
    ),
  ];

  for (const anchor of anchors) {
    const rawHref = (anchor[1] ?? anchor[2] ?? '')
      .replace(/&amp;/g, '&')
      .trim();

    if (
      !rawHref ||
      rawHref.startsWith('#') ||
      /^(?:mailto:|tel:|javascript:|data:)/i.test(rawHref)
    ) {
      continue;
    }

    let targetUrl;

    try {
      targetUrl = new URL(rawHref, `${SITE_URL}${route}`);
    } catch {
      throw new Error(`Malformed link in ${route}: ${rawHref}`);
    }

    if (
      targetUrl.protocol !== 'http:' &&
      targetUrl.protocol !== 'https:'
    ) {
      continue;
    }

    const targetHostname = targetUrl.hostname.toLowerCase();

    // Ignore external websites.
    if (
      targetHostname !== CANONICAL_HOSTNAME &&
      targetHostname !== APEX_HOSTNAME
    ) {
      continue;
    }

    assert.equal(
      targetHostname,
      CANONICAL_HOSTNAME,
      `Internal link uses non-canonical hostname in ${route}: ${rawHref}`,
    );

    assert.equal(
      targetUrl.protocol,
      'https:',
      `Internal link must use HTTPS in ${route}: ${rawHref}`,
    );

    const targetFile = resolveExportedTarget(targetUrl);

    assert.ok(
      targetFile,
      `Broken internal link in ${route}: ${rawHref} -> ${targetUrl.pathname}`,
    );

    internalLinksChecked += 1;
  }

  const title = extractAttr(html, /<title>([^<]+)<\/title>/);
  const desc = extractAttr(html, /<meta\s+name="description"\s+content="([^"]*)"/);
  const canonical = extractAttr(html, /<link\s+rel="canonical"\s+href="([^"]+)"/);
  const ogUrl = extractAttr(html, /<meta\s+property="og:url"\s+content="([^"]+)"/);
  const ogImg = extractAttr(html, /<meta\s+property="og:image"\s+content="([^"]+)"/);
  const twImg = extractAttr(html, /<meta\s+name="twitter:image"\s+content="([^"]+)"/);
  const robotsMeta = extractAttr(html, /<meta\s+name="robots"\s+content="([^"]+)"/);

  assert.ok(title && title.length > 5, `Missing/short <title> in ${route}`);
  assert.ok(desc && desc.length > 25, `Missing/short description in ${route}`);

  if (NOINDEX_PATHS.has(route)) {
    assert.ok(robotsMeta && robotsMeta.includes('noindex'), `Expected noindex meta in ${route}, got ${robotsMeta}`);
    continue;
  }

  if (CONSOLIDATED_DUPLICATES.has(route)) {
    assert.equal(canonical, CONSOLIDATED_DUPLICATES.get(route), `Duplicate canonical mismatch on ${route}`);
    continue;
  }

  const expectedCanonical = `${SITE_URL}${route}`;
  assert.equal(canonical, expectedCanonical, `Canonical mismatch on ${route}: got ${canonical}`);
  assert.equal(ogUrl, expectedCanonical, `og:url mismatch on ${route}: got ${ogUrl}`);
  assert.equal(ogImg, `${SITE_URL}/assets/og-sharing-banner.png`, `og:image mismatch on ${route}`);
  assert.equal(twImg, `${SITE_URL}/assets/og-sharing-banner.png`, `twitter:image mismatch on ${route}`);

  if (seenIndexableTitles.has(title)) {
    throw new Error(`Duplicate <title> "${title}" on ${route} and ${seenIndexableTitles.get(title)}`);
  }
  seenIndexableTitles.set(title, route);

  if (seenIndexableDescriptions.has(desc)) {
    throw new Error(
      `Duplicate description "${desc}" on ${route} and ${seenIndexableDescriptions.get(desc)}`,
    );
  }
  seenIndexableDescriptions.set(desc, route);

  indexableChecked.push(route);
}

// 5. Verify no page-level CSR bailouts on benchmark, compare, and challenge
const EXPECTED_H1 = {
  '/benchmark/': /Browser Capability &(?:amp;)? Performance Benchmark/,
  '/compare/': /Compare Ciphers Side by Side/,
  '/challenge/': /Practice Challenge Hub/,
};

for (const route of ['/benchmark/', '/compare/', '/challenge/']) {
  const file = path.join(OUT_DIR, route.slice(1), 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const resolvedBlockIdx = html.indexOf('<div hidden id="S:0">');
  assert.ok(resolvedBlockIdx !== -1, `Missing resolved static HTML container on ${route}`);
  const resolvedHtml = html.slice(resolvedBlockIdx);

  assert.ok(
    !resolvedHtml.includes('BAILOUT_TO_CLIENT_SIDE_RENDERING'),
    `Page-level CSR bailout inside rendered payload on ${route}`,
  );
  assert.ok(
    !/Loading (?:benchmark|compare|practice challenge) workspace\.\.\./i.test(resolvedHtml),
    `Old CSR Suspense bailout fallback leaked in ${route}`,
  );
  assert.ok(EXPECTED_H1[route].test(resolvedHtml), `Missing expected <h1> on ${route}`);

  const plainText = resolvedHtml
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const wordCount = plainText.split(' ').length;
  assert.ok(wordCount >= 350, `Expected substantial static content (>= 350 words) on ${route}, got ${wordCount}`);

  const links = [...resolvedHtml.matchAll(/<a\s+[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(links.length >= 15, `Too few crawlable links (${links.length}) in ${route}`);
}

assert.ok(
  jsonLdBlocksChecked > 0,
  'No valid JSON-LD blocks were found in exported HTML',
);

assert.ok(
  internalLinksChecked > 0,
  'No same-site internal links were checked',
);

assert.equal(
  locs.length,
  indexableChecked.length,
  `Mismatch between sitemap URL count (${locs.length}) and indexable HTML routes (${indexableChecked.length})`,
);

console.log(
  `✅ SEO static export verification passed: ${indexableChecked.length} unique indexable HTML routes, ${locs.length} sitemap URLs, ${llmsUrls.length} llms.txt URLs, ${internalLinksChecked} internal links, ${jsonLdBlocksChecked} valid JSON-LD blocks, and 0 errors.`,
);
