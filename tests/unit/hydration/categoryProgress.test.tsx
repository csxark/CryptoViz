import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import LearningProgressionFooter from '@/components/learning/LearningProgressionFooter';

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe('LearningProgressionFooter / CategoryProgress hydration safety', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('produces identical initial markup without reading localStorage during SSR', () => {
    localStorage.setItem('cryptoviz-recently-viewed', JSON.stringify(['aes', 'des']));

    // Server render has no window/localStorage access; CategoryProgress must not render progressbar in SSR HTML
    const ssrHtml = renderToString(
      <LearningProgressionFooter cipherId="aes" context="visualizer" />,
    );
    expect(ssrHtml).not.toContain('role="progressbar"');
  });

  it('loads localStorage progress safely after mount', async () => {
    localStorage.setItem('cryptoviz-recently-viewed', JSON.stringify(['aes', 'des']));

    render(<LearningProgressionFooter cipherId="aes" context="visualizer" />);

    await waitFor(() => {
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });
  });

  it('handles malformed localStorage data gracefully without throwing', async () => {
    localStorage.setItem('cryptoviz-recently-viewed', '{bad-json');

    render(<LearningProgressionFooter cipherId="aes" context="visualizer" />);

    await waitFor(() => {
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '1');
    });
  });
});
