import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi, beforeAll, afterAll } from 'vitest';
import WorkspaceHeader from '@/components/layout/WorkspaceHeader';
import WorkspaceLayout from '@/components/layout/WorkspaceLayout';
import GlobalLoading from '@/app/loading';
import { AutomatedCryptanalysisWorkbench } from '@/components/attacks/AutomatedCryptanalysisWorkbench';
import BellcoreFaultSimulator from '@/components/attacks/BellcoreFaultSimulator';
import EcbPatternLeakageSimulator from '@/components/attacks/EcbPatternLeakageSimulator';
import ReplayAttackSimulator from '@/components/attacks/ReplayAttackSimulator';
import SideChannelWaveformLab from '@/components/attacks/SideChannelWaveformLab';
import ReedSolomonDemo from '@/components/ReedSolomonDemo';
import EMVExplorer from '@/components/emv/EMVExplorer';
import OpenPGPExplorer from '@/components/openpgp/OpenPGPExplorer';
import SignalMessagingLab from '@/components/signal/SignalMessagingLab';
import FrodoKemVisualizer from '@/components/cipher/FrodoKemVisualizer';
import CertificateValidationVisualizer from '@/components/security/CertificateValidationVisualizer';
import CryptoAuditSandbox from '@/components/security/CryptoAuditSandbox';
import PageTemplate from '@/components/layout/PageTemplate';

vi.mock('next/navigation', () => ({
  usePathname: () => '/visualizer/aes',
}));

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/components/layout/Navbar', () => ({
  default: () => <nav aria-label="Main navigation">Navbar</nav>,
}));

vi.mock('@/components/layout/Sidebar', () => ({
  default: () => <aside>Sidebar</aside>,
}));

describe('Semantic HTML landmarks and heading hierarchy', () => {
  beforeAll(() => {
    vi.stubGlobal(
      'Worker',
      class MockWorker {
        postMessage() {}
        terminate() {}
        addEventListener() {}
        removeEventListener() {}
      },
    );
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it('WorkspaceHeader uses h2 instead of duplicate h1', () => {
    render(<WorkspaceHeader activeCipherId="aes" />);
    expect(screen.queryAllByRole('heading', { level: 1 })).toHaveLength(0);
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });

  it('WorkspaceLayout and GlobalLoading do not render nested <main> landmarks', () => {
    const { container: wsContainer } = render(
      <WorkspaceLayout activeCipherId="aes">
        <div>Content</div>
      </WorkspaceLayout>,
    );
    expect(wsContainer.querySelectorAll('main')).toHaveLength(0);

    const { container: loadContainer } = render(<GlobalLoading />);
    expect(loadContainer.querySelectorAll('main')).toHaveLength(0);
  });

  it.each([
    ['AutomatedCryptanalysisWorkbench', <AutomatedCryptanalysisWorkbench key="1" />],
    ['BellcoreFaultSimulator', <BellcoreFaultSimulator key="2" />],
    ['EcbPatternLeakageSimulator', <EcbPatternLeakageSimulator key="3" />],
    ['ReplayAttackSimulator', <ReplayAttackSimulator key="4" />],
    ['SideChannelWaveformLab', <SideChannelWaveformLab key="5" />],
    ['ReedSolomonDemo', <ReedSolomonDemo key="6" />],
    ['EMVExplorer', <EMVExplorer key="7" />],
    ['OpenPGPExplorer', <OpenPGPExplorer key="8" />],
    ['SignalMessagingLab', <SignalMessagingLab key="9" />],
  ])('%s renders a semantic <h1> heading', (_name, element) => {
    render(element);
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s.length).toBeGreaterThanOrEqual(1);
  });

  it('supports contextual heading levels and keeps embedded wrappers free of nested <main>', () => {
    const { unmount: u1 } = render(<FrodoKemVisualizer headingLevel="h1" />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    u1();

    const { unmount: u2 } = render(<FrodoKemVisualizer />);
    expect(screen.queryAllByRole('heading', { level: 1 })).toHaveLength(0);
    u2();

    const { unmount: u3 } = render(
      <>
        <SideChannelWaveformLab headingLevel="h2" />
        <AutomatedCryptanalysisWorkbench headingLevel="h2" />
        <CryptoAuditSandbox headingLevel="h2" />
      </>,
    );
    expect(screen.queryAllByRole('heading', { level: 1 })).toHaveLength(0);
    u3();

    const { container: certContainer, unmount: u4 } = render(
      <CertificateValidationVisualizer showHeader={false} />,
    );
    expect(screen.queryAllByRole('heading', { level: 1 })).toHaveLength(0);
    expect(certContainer.querySelectorAll('main')).toHaveLength(0);
    u4();

    const { container: pageTplContainer } = render(
      <PageTemplate category="learn" title="Sample Title">
        <div>Body</div>
      </PageTemplate>,
    );
    expect(pageTplContainer.querySelectorAll('main')).toHaveLength(0);
  });
});
