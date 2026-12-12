import React from 'react';
import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import sitemap from '@/app/sitemap';
import VisualizerIndex, { metadata as visualizerMetadata } from '@/app/visualizer/page';
import LearningPathsPage from '@/app/learning-paths/page';
import VisualizerDirectoryContent from '@/components/cipher/VisualizerDirectoryContent';

vi.mock('next/navigation', () => ({
  usePathname: () => '/visualizer/',
}));

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/components/layout/Navbar', () => ({
  default: () => <nav aria-label="Main navigation">Navbar</nav>,
}));

vi.mock('@/app/learning-paths/LearningPathsClient', () => ({
  default: () => <div>LearningPathsClient</div>,
}));

describe('/visualizer/ SEO & directory contract', () => {
  it('defines exact target metadata, canonical URL, and Open Graph/Twitter consistency', () => {
    expect(visualizerMetadata.title).toBe(
      'Cryptography Visualizers: AES, RSA & Hashing | CryptoViz',
    );
    expect(visualizerMetadata.description).toBe(
      'Explore interactive cryptography visualizers for AES, RSA, hashing, and key exchange. Follow algorithm steps and inspect transformations in your browser.',
    );
    expect(visualizerMetadata.alternates?.canonical).toBe(
      'https://www.cryptovizapp.xyz/visualizer/',
    );
    expect(visualizerMetadata.openGraph?.url).toBe(
      'https://www.cryptovizapp.xyz/visualizer/',
    );
    expect(visualizerMetadata.openGraph?.title).toBe(visualizerMetadata.title);
    expect(visualizerMetadata.twitter?.title).toBe(visualizerMetadata.title);
  });

  it('renders crawlable server HTML with one h1, required h2 headings, and non-skipped heading hierarchy', () => {
    const html = renderToStaticMarkup(<VisualizerIndex />);
    const doc = new DOMParser().parseFromString(`<!DOCTYPE html><body>${html}</body>`, 'text/html');

    const h1s = doc.querySelectorAll('h1');
    expect(h1s).toHaveLength(1);
    expect(h1s[0].textContent?.trim()).toBe('Explore cryptography step by step');

    const h2Texts = Array.from(doc.querySelectorAll('h2')).map((h) => h.textContent?.trim());
    expect(h2Texts).toContain('Choose a visualizer by learning goal');
    expect(h2Texts).toContain('How to use a cryptography visualizer');
    expect(h2Texts).toContain('Related learning resources');

    const headings = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    let prevLevel = 0;
    for (const heading of headings) {
      const level = Number(heading.tagName.slice(1));
      if (prevLevel > 0) {
        expect(level).toBeLessThanOrEqual(prevLevel + 1);
      }
      prevLevel = level;
    }

    const plainWords = (doc.body.textContent ?? '').trim().split(/\s+/).length;
    expect(plainWords).toBeGreaterThan(350);
  });

  it('links only to published sitemap routes and includes required related resource routes', () => {
    const sitemapPaths = new Set(
      sitemap().map((entry) => new URL(entry.url).pathname),
    );
    expect(sitemapPaths.has('/visualizer/')).toBe(true);

    const { container } = render(<VisualizerDirectoryContent />);
    const hrefs = Array.from(container.querySelectorAll('a[href]')).map((a) =>
      a.getAttribute('href'),
    );

    expect(hrefs.length).toBeGreaterThan(25);

    for (const requiredRoute of [
      '/learning-paths/',
      '/compare/',
      '/benchmark/',
      '/attacks/',
      '/protocols/',
      '/visualizer/caesar/',
      '/visualizer/aes/',
      '/visualizer/rsa/',
      '/visualizer/sha256/',
      '/visualizer/tls13-handshake/',
    ]) {
      expect(hrefs).toContain(requiredRoute);
    }

    for (const href of hrefs) {
      expect(href).toBeTruthy();
      expect(sitemapPaths.has(href!)).toBe(true);
    }
  });

  it('renders a contextual link back to /visualizer/ on /learning-paths/', () => {
    render(<LearningPathsPage />);
    const visualizerLink = screen.getByRole('link', {
      name: 'Explore interactive cryptography visualizers',
    });
    expect(visualizerLink).toHaveAttribute('href', '/visualizer/');
  });
});
