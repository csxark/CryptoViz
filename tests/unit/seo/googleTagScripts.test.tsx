import React from 'react';
import { render, cleanup } from '@testing-library/react';
import { describe, expect, it, afterEach, vi } from 'vitest';
import { GoogleTagScripts, getValidatedGtmId } from '@/components/analytics/GoogleTagScripts';

describe('GoogleTagScripts', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    document.querySelectorAll('script').forEach((node) => node.remove());
  });

  describe('getValidatedGtmId', () => {
    it('accepts valid GTM container IDs and trims surrounding whitespace', () => {
      expect(getValidatedGtmId('GTM-5LXP48BQ')).toBe('GTM-5LXP48BQ');
      expect(getValidatedGtmId('  GTM-ABC123  ')).toBe('GTM-ABC123');
    });

    it('rejects empty, missing, non-GTM, or malformed container IDs', () => {
      expect(getValidatedGtmId(undefined)).toBeNull();
      expect(getValidatedGtmId('')).toBeNull();
      expect(getValidatedGtmId('   ')).toBeNull();
      expect(getValidatedGtmId('G-12345678')).toBeNull();
      expect(getValidatedGtmId('gtm-lowercase')).toBeNull();
      expect(getValidatedGtmId('GTM-5LXP48BQ&l=evil')).toBeNull();
      expect(getValidatedGtmId('GTM-5LXP48BQ"><script>')).toBeNull();
    });

    it('reads NEXT_PUBLIC_GTM_ID from process.env by default', () => {
      vi.stubEnv('NEXT_PUBLIC_GTM_ID', 'GTM-TEST999');
      expect(getValidatedGtmId()).toBe('GTM-TEST999');
    });
  });

  describe('rendering behavior', () => {
    it('returns null outside production by default (e.g. Vitest test env)', () => {
      vi.stubEnv('NEXT_PUBLIC_GTM_ID', 'GTM-5LXP48BQ');
      const { container } = render(<GoogleTagScripts />);
      expect(container.firstChild).toBeNull();
      expect(document.querySelectorAll('script').length).toBe(0);
    });

    it('returns null when enabled is true but GTM ID is missing or invalid', () => {
      const { container: missingContainer } = render(
        <GoogleTagScripts enabled={true} gtmId={null} />,
      );
      expect(missingContainer.firstChild).toBeNull();

      const { container: invalidContainer } = render(
        <GoogleTagScripts enabled={true} gtmId="invalid-id" />,
      );
      expect(invalidContainer.firstChild).toBeNull();
      expect(document.querySelectorAll('script').length).toBe(0);
    });

    it('renders initialization before GTM loader script in production with valid ID', () => {
      render(<GoogleTagScripts enabled={true} gtmId="GTM-5LXP48BQ" />);

      const scripts = Array.from(document.querySelectorAll('script'));
      expect(scripts.length).toBe(2);

      const [initScript, loaderScript] = scripts;
      expect(initScript.id).toBe('google-tag-init');
      expect(initScript.textContent).toContain('window.dataLayer = window.dataLayer || [];');
      expect(initScript.textContent).toContain('function gtag(){dataLayer.push(arguments);}');
      expect(initScript.textContent).toContain("gtag('js', new Date());");

      expect(loaderScript.id).toBe('google-tag-manager');
      expect(loaderScript.getAttribute('src')).toBe(
        'https://www.googletagmanager.com/gtm.js?id=GTM-5LXP48BQ',
      );
    });
  });
});
