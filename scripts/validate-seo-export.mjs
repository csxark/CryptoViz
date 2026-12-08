import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const exportRoot = path.resolve('out');
const sitemapFile = path.join(exportRoot, 'sitemap.xml');
assert.ok(existsSync(sitemapFile), 'Missing exported sitemap.xml');

const sitemap = readFileSync(sitemapFile, 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.ok(urls.length > 0, 'Sitemap has no URL entries');
assert.equal(new Set(urls).size, urls.length, 'Sitemap contains duplicate URLs');

const titleAuditPaths = new Set([
  '/', '/certificate-validation/', '/cipher-lifecycle/', '/emv/', '/encoding/',
  '/entropy-harvesting/', '/entropy-workbench/', '/finite-field/', '/hash-collision/',
  '/ibe-pairings/', '/interview/', '/modular-arithmetic/', '/myth-busters/',
  '/resources/', '/security-games/',
]);
const descriptionAuditPaths = new Set([
  '/advisor/', '/attacks/', '/bloom-filter/', '/cipher-identifier/', '/cipher-sandbox/',
  '/collections/', '/cryptanalysis/sbox/', '/emv/', '/fpe-playground/', '/modes/',
  '/modular-arithmetic/', '/pipeline/', '/rainbow-table/', '/sbox/', '/timeline/',
]);
const headingAuditPaths = new Set([
  '/', '/attacks/', '/benchmark/', '/drbg-visualizer/', '/ecc-playground/', '/emv/',
  '/encoding-errors/', '/finite-field/', '/fpe-playground/', '/hash-collision/',
  '/homomorphic/', '/learning-paths/', '/modular-arithmetic/', '/myth-busters/',
  '/pipeline/', '/resources/', '/timeline/',
]);
const titleOwners = new Map();
const failures = [];
const stats = { routes: urls.length, titlesOver60: 0, descriptionsOver160: 0, skippedHeadings: 0, skippedOutsideAudit: 0, internalLinks: 0 };
const attribute = (tag, name) => {
  const match = tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'));
  return match?.[1] ?? '';
};
const decodeHtmlEntities = (value) => value.replace(
  /&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi,
  (entity, code) => {
    if (code[0] === '#') {
      const point = code[1].toLowerCase() === 'x'
        ? Number.parseInt(code.slice(2), 16)
        : Number.parseInt(code.slice(1), 10);
      return Number.isFinite(point) && point <= 0x10ffff
        ? String.fromCodePoint(point)
        : entity;
    }
    return ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[code.toLowerCase()] ?? entity;
  },
);

for (const url of urls) {
  const pathname = new URL(url).pathname;
  const relativePath = pathname.replace(/^\/+|\/+$/g, '');
  const htmlFile = path.join(exportRoot, relativePath, 'index.html');
  const resolvedFile = relativePath ? htmlFile : path.join(exportRoot, 'index.html');
  if (!existsSync(resolvedFile)) {
    failures.push(`${pathname}: sitemap URL has no exported HTML`);
    continue;
  }

  const html = readFileSync(resolvedFile, 'utf8');
  const title = decodeHtmlEntities(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1].replace(/<[^>]*>/g, '').trim() ?? '');
  const descriptionTag = html.match(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/i)?.[0] ?? '';
  const robotsTag = html.match(/<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/i)?.[0] ?? '';
  const canonicalTag = html.match(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i)?.[0] ?? '';
  const metaContent = (kind, name) => {
    const tag = html.match(new RegExp(`<meta\\b(?=[^>]*\\b${kind}=["']${name}["'])[^>]*>`, 'i'))?.[0] ?? '';
    return attribute(tag, 'content');
  };
  const description = decodeHtmlEntities(attribute(descriptionTag, 'content').trim());
  const canonical = attribute(canonicalTag, 'href');
  const robots = attribute(robotsTag, 'content');
  const h1Count = [...html.matchAll(/<h1\b/gi)].length;
  const auditedHeadings = headingAuditPaths.has(pathname);

  if (!title) failures.push(`${pathname}: missing title`);
  if (titleOwners.has(title)) failures.push(`${pathname}: duplicate title also used by ${titleOwners.get(title)}`);
  else titleOwners.set(title, pathname);
  if (title.length > 60) stats.titlesOver60 += 1;
  if (!description) failures.push(`${pathname}: missing meta description`);
  if (description.length > 160) stats.descriptionsOver160 += 1;
  if (titleAuditPaths.has(pathname) && title.length > 60) failures.push(`${pathname}: audited title exceeds 60 characters (${title.length})`);
  if (descriptionAuditPaths.has(pathname) && description.length > 160) failures.push(`${pathname}: audited description exceeds 160 characters (${description.length})`);
  if (!canonical) failures.push(`${pathname}: missing canonical URL`);
  else if (canonical !== url) failures.push(`${pathname}: canonical does not match sitemap URL (${canonical})`);
  if (/noindex/i.test(robots)) failures.push(`${pathname}: sitemap includes a noindex page`);
  if (h1Count !== 1) failures.push(`${pathname}: expected one H1, found ${h1Count}`);
  for (const [kind, name] of [
    ['property', 'og:title'], ['property', 'og:description'], ['property', 'og:url'], ['property', 'og:image'],
    ['name', 'twitter:card'], ['name', 'twitter:title'], ['name', 'twitter:description'], ['name', 'twitter:image'],
  ]) {
    if (!metaContent(kind, name)) failures.push(`${pathname}: missing ${name} metadata`);
  }
  if (metaContent('property', 'og:url') !== url) failures.push(`${pathname}: Open Graph URL does not match sitemap URL`);

  let previousHeading = null;
  for (const heading of html.matchAll(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    const level = Number(heading[1]);
    const headingText = heading[2].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (previousHeading && level > previousHeading.level + 1) {
      stats.skippedHeadings += 1;
      if (auditedHeadings) failures.push(`${pathname}: heading skips from H${previousHeading.level} "${previousHeading.text}" to H${level} "${headingText}"`);
      else stats.skippedOutsideAudit += 1;
    }
    previousHeading = { level, text: headingText };
  }

  let jsonLdCount = 0;
  for (const script of html.matchAll(/<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi)) {
    jsonLdCount += 1;
    try {
      const data = JSON.parse(script[1]);
      if (!data || data['@context'] !== 'https://schema.org') failures.push(`${pathname}: JSON-LD is missing the schema.org context`);
      const ids = [];
      const collectIds = (item) => {
        if (!item || typeof item !== 'object') return;
        if (typeof item['@id'] === 'string' && Object.keys(item).some((key) => key !== '@id')) ids.push(item['@id']);
        for (const value of Object.values(item)) {
          if (Array.isArray(value)) value.forEach(collectIds);
          else if (value && typeof value === 'object') collectIds(value);
        }
      };
      collectIds(data);
      if (new Set(ids).size !== ids.length) failures.push(`${pathname}: duplicate JSON-LD @id values`);
    } catch {
      failures.push(`${pathname}: invalid JSON-LD`);
    }
  }
  if (jsonLdCount === 0) failures.push(`${pathname}: missing structured data`);

  for (const anchor of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attribute(anchor[0], 'href');
    if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:|data:)/i.test(href)) continue;
    let target;
    try { target = new URL(href, url); } catch { failures.push(`${pathname}: invalid internal link ${href}`); continue; }
    if (target.origin !== new URL(url).origin) continue;
    const targetPath = decodeURIComponent(target.pathname);
    if (/\.[a-z0-9]{2,5}$/i.test(targetPath)) {
      if (!existsSync(path.join(exportRoot, targetPath.replace(/^\/+/, '')))) failures.push(`${pathname}: broken internal asset link ${href}`);
    } else {
      const normalized = targetPath.replace(/^\/+|\/+$/g, '');
      const targetFile = normalized ? path.join(exportRoot, normalized, 'index.html') : path.join(exportRoot, 'index.html');
      if (!existsSync(targetFile)) failures.push(`${pathname}: broken internal route link ${href}`);
    }
    stats.internalLinks += 1;
  }
}

const robotsFile = path.join(exportRoot, 'robots.txt');
if (!existsSync(robotsFile)) failures.push('Missing exported robots.txt');
else {
  const robots = readFileSync(robotsFile, 'utf8');
  if (!/User-agent:\s*\*/i.test(robots)) failures.push('robots.txt has no wildcard user-agent section');
  if (!/Sitemap:\s*https:\/\/www\.cryptovizapp\.xyz\/sitemap\.xml/i.test(robots)) failures.push('robots.txt sitemap URL is missing or inconsistent');
}

console.log(`SEO export: ${stats.routes} sitemap URLs; ${stats.titlesOver60} titles over 60 chars; ${stats.descriptionsOver160} descriptions over 160 chars; ${stats.skippedHeadings} skipped heading levels (${stats.skippedOutsideAudit} outside the supplied heading list); ${stats.internalLinks} internal links checked.`);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('SEO export validation passed.');
}
