import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import RainbowTableDemo from '@/components/rainbowTable/rainbowTableDemo';

describe('RainbowTableDemo salt & timing hydration safety', () => {
  it('produces deterministic SSR markup even when performance.now() fluctuates', () => {
    let t = 10;
    const spy = vi.spyOn(performance, 'now').mockImplementation(() => {
      t += 5.123;
      return t;
    });
    const html1 = renderToString(<RainbowTableDemo />);
    const html2 = renderToString(<RainbowTableDemo />);
    spy.mockRestore();
    expect(html1).toBe(html2);
  });

  it('initializes with a non-empty deterministic sample salt and regenerates via user action', () => {
    render(<RainbowTableDemo />);

    // Switch to the Salting Defense tab
    fireEvent.click(screen.getByRole('button', { name: /Salting Defense/i }));

    const saltInput = screen.getByDisplayValue(/^[0-9a-f]{16}$/i) as HTMLInputElement;
    const initialSalt = saltInput.value;
    expect(initialSalt).toBe('a1b2c3d4e5f60718');

    const regenButton = screen.getByTitle('Generate New Salt');
    fireEvent.click(regenButton);

    expect(saltInput.value).toMatch(/^[0-9a-f]{16}$/i);
    expect(saltInput.value).not.toBe('');
  });
});
