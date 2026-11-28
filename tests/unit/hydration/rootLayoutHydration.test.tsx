import React from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { act } from '@testing-library/react';
import { describe, expect, it, vi, afterEach } from 'vitest';

vi.mock('next/font/google', () => ({
  Geist: () => ({ variable: '--font-geist-sans' }),
  Geist_Mono: () => ({ variable: '--font-geist-mono' }),
}));

vi.mock('@vercel/analytics/next', () => ({
  Analytics: () => null,
}));

vi.mock('@/components/offline/ServiceWorkerIntegrity', () => ({
  default: () => null,
}));

vi.mock('@/app/globals.css', () => ({}));

import RootLayout from '@/app/layout';

describe('RootLayout hydration resilience against browser extension attributes', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sets suppressHydrationWarning on both <html> and <body> elements', () => {
    const htmlElement = RootLayout({
      children: <p>CryptoViz content</p>,
    }) as React.ReactElement<{ suppressHydrationWarning?: boolean; children?: React.ReactNode }>;

    expect(htmlElement.type).toBe('html');
    expect(htmlElement.props.suppressHydrationWarning).toBe(true);

    const children = React.Children.toArray(htmlElement.props.children) as React.ReactElement<{
      suppressHydrationWarning?: boolean;
    }>[];
    const bodyElement = children.find((child) => child.type === 'body');

    expect(bodyElement).toBeDefined();
    expect(bodyElement?.props.suppressHydrationWarning).toBe(true);
  });

  it('hydrates cleanly when an extension injects Grammarly attributes on <body>', async () => {
    const htmlElement = RootLayout({
      children: <p>CryptoViz content</p>,
    });

    const ssrHtml = renderToString(htmlElement);
    const doc = new DOMParser().parseFromString(`<!DOCTYPE html>${ssrHtml}`, 'text/html');

    // Simulate Grammarly extension mutating <body> and theme-init mutating <html> before hydration
    doc.documentElement.classList.add('dark');
    doc.body.setAttribute('data-new-gr-c-s-check-loaded', '14.1351.0');
    doc.body.setAttribute('data-gr-ext-installed', '');

    const recoverableErrors: unknown[] = [];
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let root: ReturnType<typeof hydrateRoot> | undefined;

    await act(async () => {
      root = hydrateRoot(doc, htmlElement, {
        onRecoverableError: (error) => {
          recoverableErrors.push(error);
        },
      });
    });

    const hydrationErrors = [
      ...recoverableErrors.map(String),
      ...errorSpy.mock.calls.flat().map(String),
    ].filter((msg) => /hydrat|didn't match/i.test(msg));

    expect(hydrationErrors).toEqual([]);
    expect(doc.body.getAttribute('data-new-gr-c-s-check-loaded')).toBe('14.1351.0');

    await act(async () => {
      root?.unmount();
    });
  });
});
