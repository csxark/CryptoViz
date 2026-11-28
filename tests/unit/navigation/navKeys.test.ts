import { describe, expect, it } from 'vitest';
import {
  getNavigationCategories,
  getDeveloperNavigationItems,
} from '@/lib/layout/navigation';
import { en } from '@/lib/i18n/locales/en';

function mockTranslator(keyPath: string): string {
  const parts = keyPath.split('.');
  let current: unknown = en;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return keyPath; // Mirrors LanguageProvider behavior when key is absent
    }
  }
  return typeof current === 'string' ? current : keyPath;
}

describe('Navigation translation key resolution', () => {
  it('never leaks raw nav.* translation keys when keys are missing from locale dictionary', () => {
    const categories = getNavigationCategories(mockTranslator, true);
    const devItems = getDeveloperNavigationItems(mockTranslator);

    for (const category of categories) {
      expect(category.name).not.toMatch(/^nav\./);
      expect(category.name.trim().length).toBeGreaterThan(0);

      for (const item of category.items ?? []) {
        expect(item.name).not.toMatch(/^nav\./);
        expect(item.name.trim().length).toBeGreaterThan(0);
      }
    }

    for (const item of devItems) {
      expect(item.name).not.toMatch(/^nav\./);
      expect(item.name.trim().length).toBeGreaterThan(0);
    }
  });
});
