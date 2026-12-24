import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import Sidebar from '@/components/layout/Sidebar';

let mockPathname = '/visualizer/aes/';

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

vi.mock('next/link', () => ({
  default: React.forwardRef<
    HTMLAnchorElement,
    React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
  >(function MockLink({ children, href, ...props }, ref) {
    return (
      <a ref={ref} href={href} {...props}>
        {children}
      </a>
    );
  }),
}));

const sampleCiphers = [
  { id: 'caesar', name: 'Caesar Cipher', category: 'classical' as const },
  { id: 'aes', name: 'AES', category: 'symmetric' as const },
  { id: 'aes-gcm', name: 'AES-GCM (AEAD)', category: 'symmetric' as const },
  { id: 'sha256', name: 'SHA-256', category: 'hash' as const },
];

describe('Sidebar responsive navigation and filtering', () => {
  beforeEach(() => {
    mockPathname = '/visualizer/aes/';
    document.body.style.overflow = '';
  });

  it('keeps mobile cipher drawer closed by default and shows active cipher on trigger', () => {
    render(<Sidebar ciphers={sampleCiphers} activeCipherId="aes" />);

    const trigger = screen.getByRole('button', { name: /AES.*All \(4\)/i });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: 'Browse ciphers' })).not.toBeInTheDocument();
  });

  it('opens mobile drawer, filters ciphers, and closes on Escape restoring focus', () => {
    render(<Sidebar ciphers={sampleCiphers} activeCipherId="aes" />);

    const trigger = screen.getByRole('button', { name: /AES.*All \(4\)/i });
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Browse ciphers' });
    expect(dialog).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    const filterInput = dialog.querySelector('input[type="search"]') as HTMLInputElement;
    expect(filterInput).toHaveFocus();

    fireEvent.change(filterInput, { target: { value: 'Caesar' } });
    expect(dialog).toHaveTextContent('Caesar Cipher');
    expect(dialog).not.toHaveTextContent('SHA-256');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Browse ciphers' })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(trigger).toHaveFocus();
  });

  it('closes mobile drawer when selecting a cipher link', () => {
    render(<Sidebar ciphers={sampleCiphers} activeCipherId="aes" />);

    fireEvent.click(screen.getByRole('button', { name: /AES.*All \(4\)/i }));
    const dialog = screen.getByRole('dialog', { name: 'Browse ciphers' });
    const caesarLink = dialog.querySelector('a[href="/visualizer/caesar/"]') as HTMLAnchorElement;
    fireEvent.click(caesarLink);

    expect(screen.queryByRole('dialog', { name: 'Browse ciphers' })).not.toBeInTheDocument();
  });

  it('marks only the exact matching cipher active (aes vs aes-gcm)', () => {
    mockPathname = '/visualizer/aes-gcm/';
    render(<Sidebar ciphers={sampleCiphers} activeCipherId="aes-gcm" />);

    const desktopSidebar = screen.getByRole('complementary', { name: 'Cipher categories' });
    const aesLink = desktopSidebar.querySelector('a[href="/visualizer/aes/"]');
    const aesGcmLink = desktopSidebar.querySelector('a[href="/visualizer/aes-gcm/"]');

    expect(aesLink).not.toHaveAttribute('aria-current');
    expect(aesGcmLink).toHaveAttribute('aria-current', 'page');
  });

  it('has zero axe accessibility violations in default and open drawer states', async () => {
    const { container } = render(<Sidebar ciphers={sampleCiphers} activeCipherId="aes" />);
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole('button', { name: /AES.*All \(4\)/i }));
    expect(await axe(container)).toHaveNoViolations();
  });
});
