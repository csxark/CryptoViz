import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import AttacksClient from '@/app/attacks/AttacksClient';
import AttackPlaygroundLayout from '@/components/attacks/AttackPlaygroundLayout';
import AttackPlaygroundSidebar from '@/components/attacks/AttackPlaygroundSidebar';
import { ATTACK_COLLECTION, getAdjacentAttacks } from '@/lib/attacks/registry';

let mockPathname = '/attacks/';

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

vi.mock('@/components/layout/Navbar', () => ({
  default: () => <nav aria-label="Main navigation">Navbar</nav>,
}));

vi.mock('@/components/layout/footer', () => ({
  default: () => <footer>Footer</footer>,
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

describe('Attack Simulator Playground', () => {
  beforeEach(() => {
    mockPathname = '/attacks/';
    document.body.style.overflow = '';
  });

  it('switches cleanly between catalog and interactive workbench tabs on /attacks/', () => {
    render(<AttacksClient />);

    expect(screen.getByRole('tab', { name: /All Simulators \(21\)/i })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByText('Brute-Force Key Search')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Side-Channel Waveform Lab/i }));
    expect(screen.getByRole('tabpanel', { name: /Featured Power and Cache Side-Channel Lab/i })).toBeInTheDocument();
    expect(screen.queryByText('Brute-Force Key Search')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Automated Cryptanalysis Solver/i }));
    expect(screen.getByRole('tabpanel', { name: /Featured Automated Workbench/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /All Simulators \(21\)/i }));
    expect(screen.getByText('Brute-Force Key Search')).toBeInTheDocument();
  });

  it('renders playground header with All Simulators, Prev, and Next links on simulator routes', () => {
    mockPathname = '/attacks/rsa/';
    const { prev, next } = getAdjacentAttacks('rsa');

    render(
      <AttackPlaygroundLayout>
        <div data-testid="active-sim">RSA Sim</div>
      </AttackPlaygroundLayout>,
    );

    expect(screen.getByTestId('active-sim')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'RSA Attack Playground' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /All Simulators/i })).toHaveAttribute('href', '/attacks/');
    expect(prev).not.toBeNull();
    expect(next).not.toBeNull();
    expect(screen.getByRole('link', { name: new RegExp(`Previous simulator: ${prev!.title}`, 'i') })).toHaveAttribute(
      'href',
      `/attacks/${prev!.slug}/`,
    );
    expect(screen.getByRole('link', { name: new RegExp(`Next simulator: ${next!.title}`, 'i') })).toHaveAttribute(
      'href',
      `/attacks/${next!.slug}/`,
    );
  });

  it('opens mobile attack drawer, filters simulators, and closes on Escape', () => {
    mockPathname = '/attacks/replay-attack/';
    render(<AttackPlaygroundSidebar />);

    const trigger = screen.getByRole('button', { name: /Replay & Packet Transmission Attack/i });
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Browse attack simulators' });
    expect(dialog).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    const filterInput = dialog.querySelector('input[type="search"]') as HTMLInputElement;
    expect(filterInput).toHaveFocus();
    fireEvent.change(filterInput, { target: { value: 'Bellcore' } });
    expect(dialog).toHaveTextContent('RSA-CRT Bellcore Fault Attack');
    expect(dialog).not.toHaveTextContent('Brute-Force Key Search');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Browse attack simulators' })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(trigger).toHaveFocus();
  });

  it('has zero duplicate slugs and zero axe violations in AttackPlaygroundSidebar', async () => {
    expect(new Set(ATTACK_COLLECTION.map((a) => a.slug)).size).toBe(ATTACK_COLLECTION.length);

    const { container } = render(<AttackPlaygroundSidebar />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
