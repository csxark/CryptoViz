import React from 'react';
import { render, screen, act, within } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import type { CipherDefinition } from '@/lib/cipher/registry';
import type { CipherResult } from '@/lib/cipher/types';

let capturedCallbacks: {
  onResult?: (result: CipherResult | null) => void;
  onError?: (message: string | null) => void;
} = {};

vi.mock('next/dynamic', () => ({
  default: (loader: () => Promise<unknown>) => {
    const src = loader.toString();
    if (src.includes('StepAnimator')) {
      return function MockStepAnimator() {
        return <div data-testid="step-animator">Step Animator Player</div>;
      };
    }
    return function MockDynamic() {
      return <div data-testid="universal-debugger">Debugger</div>;
    };
  },
}));

vi.mock('@/components/cipher/CipherExecutionController', () => ({
  useCipherExecutionController: (params: typeof capturedCallbacks) => {
    capturedCallbacks = params;
    return { run: vi.fn(), loading: false, workerError: null };
  },
}));

vi.mock('@/components/cipher/CipherInputPanel', () => ({
  default: () => <div data-testid="input-panel">Input Panel</div>,
}));

vi.mock('@/components/cipher/CipherOptionsPanel', () => ({
  default: () => <div data-testid="options-panel">Options Panel</div>,
}));

vi.mock('@/components/cipher/CipherVisualizerHost', () => ({
  default: () => <div data-testid="visualizer-host">Visualizer Host</div>,
}));

vi.mock('@/components/cipher/TraceTransferControls', () => ({
  default: () => <div data-testid="trace-transfer-controls">Export Trace / Import Trace</div>,
}));

vi.mock('@/components/cipher/WhereIsThisUsed', () => ({
  default: () => <section data-testid="where-is-this-used">Where Is This Used?</section>,
}));

import CipherLayout from '@/components/cipher/CipherLayout';

const mockCipher: CipherDefinition = {
  id: 'hill',
  name: 'Hill Cipher',
  category: 'classical',
  description: 'A polygraphic substitution cipher using 2x2 matrix multiplication modulo 26.',
  defaultKey: 'HILL',
  defaultInput: 'HELP',
  securityStatus: 'broken',
};

function isBefore(a: Element, b: Element) {
  return Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
}

describe('CipherLayout UX ordering and error visibility', () => {
  beforeEach(() => {
    capturedCallbacks = {};
  });

  it('shows errors at the top and inside the result area with a fix hint', () => {
    render(<CipherLayout cipher={mockCipher} />);

    act(() => {
      capturedCallbacks.onResult?.(null);
      capturedCallbacks.onError?.('Key is required.');
    });

    const alerts = screen.getAllByRole('alert');
    expect(alerts).toHaveLength(1);
    const topAlert = alerts[0];
    const inputPanel = screen.getByTestId('input-panel');
    const resultSection = screen.getByRole('region', { name: 'Cipher result' });

    expect(isBefore(topAlert, inputPanel)).toBe(true);
    expect(topAlert).toHaveTextContent('Execution Error');
    expect(topAlert).toHaveTextContent('Key is required.');
    expect(topAlert).toHaveTextContent(/How to fix:/i);

    expect(within(resultSection).getByText('Key is required.')).toBeInTheDocument();
    expect(within(resultSection).getByText(/Enter a valid key/i)).toBeInTheDocument();
    expect(within(resultSection).queryByText('No output yet')).not.toBeInTheDocument();
  });

  it('places the step-by-step player right below the result and trace transfer at the bottom', async () => {
    render(<CipherLayout cipher={mockCipher} />);

    act(() => {
      capturedCallbacks.onError?.(null);
      capturedCallbacks.onResult?.({
        output: 'STNW',
        steps: [
          {
            label: 'Key setup',
            description: 'Read key into matrix',
            input: 'ERTR',
            output: 'HELP',
          },
        ],
      });
    });

    const resultSection = screen.getByRole('region', { name: 'Cipher result' });
    const traceSection = screen.getByRole('region', { name: 'Step-by-step trace' });
    const visualizerHost = screen.getByTestId('visualizer-host');
    const whereUsed = screen.getByTestId('where-is-this-used');
    const traceTransferSection = screen.getByRole('region', { name: 'Trace Export & Import' });

    expect(isBefore(resultSection, traceSection)).toBe(true);
    expect(isBefore(traceSection, visualizerHost)).toBe(true);
    expect(isBefore(visualizerHost, whereUsed)).toBe(true);
    expect(isBefore(whereUsed, traceTransferSection)).toBe(true);
  });
});
