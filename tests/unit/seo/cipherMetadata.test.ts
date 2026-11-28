import { describe, expect, it } from 'vitest';
import { CIPHER_REGISTRY } from '@/lib/cipher/registry';
import { buildCipherMetadata } from '@/lib/seo/site';

describe('Cipher Metadata Quality Contract (all 232 ciphers)', () => {
  it('generates unique titles and non-truncated, unique descriptions for every cipher', () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const cipher of CIPHER_REGISTRY) {
      const meta = buildCipherMetadata(cipher);
      const title = String(meta.title ?? '');
      const desc = String(meta.description ?? '');

      expect(title.length, `Missing title for ${cipher.id}`).toBeGreaterThan(10);
      expect(titles.has(title), `Duplicate title "${title}" for ${cipher.id}`).toBe(false);
      titles.add(title);

      expect(desc.length, `Description too short for ${cipher.id}: "${desc}"`).toBeGreaterThanOrEqual(70);
      expect(descriptions.has(desc), `Duplicate description "${desc}" for ${cipher.id}`).toBe(false);
      descriptions.add(desc);

      // Verify description retains algorithm description content after the classification colon
      const colonIdx = desc.indexOf(': ');
      expect(colonIdx, `Missing classification separator in ${cipher.id}: "${desc}"`).toBeGreaterThan(20);
      expect(desc.slice(colonIdx + 2).trim().length, `Empty algorithm text in ${cipher.id}`).toBeGreaterThan(15);
    }

    expect(titles.size).toBe(CIPHER_REGISTRY.length);
    expect(descriptions.size).toBe(CIPHER_REGISTRY.length);
  });
});
