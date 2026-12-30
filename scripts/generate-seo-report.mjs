#!/usr/bin/env node
/**
 * Generates a machine-readable SEO validation report from the static export in `out/`.
 * Output: `reports/seo-recovery-report.json`
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'out');
const SITE = 'https://www.cryptovizapp.xyz';
const REPORT_DIR = path.join(ROOT, 'reports');
const REPORT_PATH = path.join(REPORT_DIR, 'seo-recovery-report.json');

if (!fs.existsSync(OUT)) {
  console.error(`Missing static export directory: ${OUT}`);
  process.exit(1);
}

const walkHtml = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walkHtml(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });

const routeFromHtml = (file) => {
  const rel = path.relative(OUT, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  return rel.endsWith('/index.html') ? `/${rel.slice(0, -10)}` : `/${rel}`;
};

const extractBodyWords = (html) => {
  const sIdx = html.indexOf('<div hidden id="S:0">');
  const chunk = sIdx !== -1 ? html.slice(sIdx) : html;
  const cleaned = chunk
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<aside\b[^>]*>[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned ? cleaned.split(' ').filter(Boolean).length : 0;
};

const sitemapXml = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
const sitemapSet = new Set(
  [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname),
);
const llmsText = fs.existsSync(path.join(OUT, 'llms.txt'))
  ? fs.readFileSync(path.join(OUT, 'llms.txt'), 'utf8')
  : '';
const llmsUrlCount = [...llmsText.matchAll(/https:\/\/www\.cryptovizapp\.xyz\/[^\s)]*/g)].length;
const robotsText = fs.readFileSync(path.join(OUT, 'robots.txt'), 'utf8');

const inbound = new Map();
const nonTrailingSlashLinks = [];
const titleMap = new Map();
const descMap = new Map();
const routes = [];

for (const file of walkHtml(OUT).sort()) {
  const route = routeFromHtml(file);
  if (['/404.html', '/_not-found.html', '/404/', '/_not-found/'].includes(route)) continue;
  const html = fs.readFileSync(file, 'utf8');
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '').trim();
  const desc = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] || '').trim();
  const canonical = (html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1] || '').trim();
  const ogUrl = (html.match(/<meta\s+property="og:url"\s+content="([^"]+)"/i)?.[1] || '').trim();
  const robots = (html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1] || '').trim();
  const h1Count = [...html.matchAll(/<h1\b/gi)].length;
  const words = extractBodyWords(html);
  const schemaTypes = new Set();
  let invalidJsonLd = false;

  for (const [, raw] of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(raw);
      const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
      for (const n of nodes) {
        if (n?.['@type']) {
          for (const t of Array.isArray(n['@type']) ? n['@type'] : [n['@type']]) schemaTypes.add(t);
        }
      }
    } catch {
      invalidJsonLd = true;
    }
  }

  const seenTargets = new Set();
  for (const m of html.matchAll(/<a\b[^>]*\bhref=(?:"([^"]*)"|'([^']*)')[^>]*>/gi)) {
    const raw = (m[1] ?? m[2] ?? '').replace(/&amp;/g, '&').trim();
    if (!raw || raw.startsWith('#') || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) continue;
    let u;
    try {
      u = new URL(raw, SITE + route);
    } catch {
      continue;
    }
    if (u.origin !== SITE) continue;
    const p = u.pathname;
    if (!p.endsWith('/') && !/\.[a-z0-9]{2,5}$/i.test(p)) {
      nonTrailingSlashLinks.push({ source: route, href: raw });
    }
    const norm = p.endsWith('/') || /\.[a-z0-9]{2,5}$/i.test(p) ? p : `${p}/`;
    if (!seenTargets.has(norm)) {
      seenTargets.add(norm);
      inbound.set(norm, (inbound.get(norm) || 0) + 1);
    }
  }

  const inSitemap = sitemapSet.has(route);
  if (inSitemap) {
    titleMap.set(title, [...(titleMap.get(title) || []), route]);
    descMap.set(desc, [...(descMap.get(desc) || []), route]);
  }

  routes.push({
    route,
    inSitemap,
    canonicalOk: inSitemap ? canonical === `${SITE}${route}` : true,
    ogUrlOk: inSitemap ? ogUrl === `${SITE}${route}` : true,
    canonical,
    robots: robots || 'index, follow',
    title,
    titleLen: title.length,
    descLen: desc.length,
    h1Count,
    bodyWords: words,
    schemaTypes: [...schemaTypes].sort(),
    invalidJsonLd,
  });
}

const enriched = routes.map((r) => ({ ...r, inboundLinks: inbound.get(r.route) || 0 }));
const indexable = enriched.filter((r) => r.inSitemap);
const orphans = indexable.filter((r) => r.inboundLinks === 0);
const titlesOver60 = indexable.filter((r) => r.titleLen > 60);
const descsOver160 = indexable.filter((r) => r.descLen > 160);
const duplicateTitles = [...titleMap.entries()].filter(([, list]) => list.length > 1);
const duplicateDescs = [...descMap.entries()].filter(([, list]) => list.length > 1);

const report = {
  generatedAt: new Date().toISOString(),
  siteUrl: SITE,
  robotsValid: /User-agent:\s*\*/i.test(robotsText) && /Allow:\s*\/\s*$/im.test(robotsText) && robotsText.includes(`Sitemap: ${SITE}/sitemap.xml`),
  summary: {
    totalExportedHtml: enriched.length,
    sitemapUrls: sitemapSet.size,
    llmsTxtUrls: llmsUrlCount,
    noindexRoutes: enriched.filter((r) => /noindex/i.test(r.robots)).length,
    canonicalMismatches: indexable.filter((r) => !r.canonicalOk).length,
    ogUrlMismatches: indexable.filter((r) => !r.ogUrlOk).length,
    badH1Routes: indexable.filter((r) => r.h1Count !== 1).length,
    duplicateTitles: duplicateTitles.length,
    duplicateDescriptions: duplicateDescs.length,
    titlesOver60: titlesOver60.length,
    descriptionsOver160: descsOver160.length,
    invalidJsonLdRoutes: enriched.filter((r) => r.invalidJsonLd).length,
    nonTrailingSlashInternalLinks: nonTrailingSlashLinks.length,
    orphanSitemapRoutes: orphans.length,
    routesWithBreadcrumbSchema: indexable.filter((r) => r.schemaTypes.includes('BreadcrumbList')).length,
  },
  issues: {
    orphans: orphans.map((r) => r.route),
    nonTrailingSlashLinks,
    titlesOver60: titlesOver60.map((r) => ({ route: r.route, titleLen: r.titleLen, title: r.title })),
    descriptionsOver160: descsOver160.map((r) => ({ route: r.route, descLen: r.descLen })),
    duplicateTitles,
    duplicateDescriptions: duplicateDescs,
  },
  keyRoutes: enriched.filter((r) =>
    ['/', '/visualizer/', '/benchmark/', '/rainbow-table/', '/attacks/', '/compare/', '/learning-paths/', '/docs/', '/glossary/', '/protocols/', '/resources/', '/timeline/', '/merkle/', '/cipher-lifecycle/', '/reference/', '/visualizer/aes/', '/visualizer/caesar/', '/visualizer/rsa/'].includes(r.route),
  ),
};

fs.mkdirSync(REPORT_DIR, { recursive: true });
fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));
console.log(`Wrote ${REPORT_PATH}`);
console.log(JSON.stringify(report.summary, null, 2));
